import {
  Injectable,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { resolveCountryIsoCode } from './constants/country-codes';
import {
  ProfessorProfileDto,
  ProfessorSearchResultItemDto,
  RecentPaperDto,
  SearchProfessorsByInstitutionResultDto,
  UniversitySearchResultDto,
} from './dto';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export interface ScholarAuthorCacheEntry {
  authorId: string;
  hIndex?: number;
  citationCount?: number;
}

@Injectable()
export class ExternalAcademicService {
  private readonly logger = new Logger(ExternalAcademicService.name);
  private readonly baseUrl = 'https://api.openalex.org';
  private readonly cacheTtlMs = 10 * 60 * 1000; // 10 minutes TTL
  private readonly memoryCache = new Map<string, CacheEntry<any>>();
  private readonly conceptIdCache = new Map<string, string>();
  private readonly topicIdCache = new Map<string, string>();
  private readonly scholarAuthorCache = new Map<string, ScholarAuthorCacheEntry | null>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Helper to retrieve OpenAlex contact email for politeness pool rate limits.
   */
  private get contactEmail(): string {
    return (
      this.configService.get<string>('OPENALEX_CONTACT_EMAIL') ||
      this.configService.get<string>('MAIL_USER') ||
      'contact@pursue.app'
    );
  }

  /**
   * Appends mailto param to OpenAlex URLs.
   */
  private buildUrl(path: string, params: Record<string, string | number | undefined>): string {
    const url = new URL(`${this.baseUrl}${path}`);
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && String(val).trim().length > 0) {
        url.searchParams.set(key, String(val));
      }
    });
    url.searchParams.set('mailto', this.contactEmail);
    return url.toString();
  }

  /**
   * Cleans OpenAlex ID from full URL (e.g. "https://openalex.org/I12345" -> "I12345").
   */
  private extractCleanId(id: string): string {
    if (!id) return '';
    return id.replace(/^https?:\/\/openalex\.org\//i, '').trim();
  }

  /**
   * Normalizes an ID for OpenAlex filter parameters.
   */
  private normalizeFilterId(id: string): string {
    const clean = this.extractCleanId(id);
    return clean;
  }

  /**
   * In-memory cache helper.
   */
  private getFromCache<T>(key: string): T | null {
    const entry = this.memoryCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.memoryCache.delete(key);
      return null;
    }
    return entry.data as T;
  }

  private setInCache<T>(key: string, data: T): void {
    this.memoryCache.set(key, {
      data,
      expiresAt: Date.now() + this.cacheTtlMs,
    });
  }

  /**
   * Performs an HTTP GET to OpenAlex with timeout and error handling.
   */
  private async fetchOpenAlex<T>(url: string): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': `Pursue-App (${this.contactEmail})`,
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        this.logger.error(`OpenAlex API responded with status ${response.status}: ${url}`);
        throw new HttpException(
          "Couldn't reach the university database, try again.",
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }

      return (await response.json()) as T;
    } catch (err: any) {
      if (err instanceof HttpException) {
        throw err;
      }
      this.logger.error(`Failed to fetch from OpenAlex (${url}): ${err?.message || err}`);
      throw new HttpException(
        "Couldn't reach the university database, try again.",
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * 1. searchUniversities:
   * Queries OpenAlex Institutions API filtered by country and optional keyword query.
   * Filters by type='education' if available and sorts by worksCount descending.
   */
  async searchUniversities(
    country: string,
    query?: string,
  ): Promise<UniversitySearchResultDto[]> {
    const isoCode = resolveCountryIsoCode(country);
    const trimmedQuery = query?.trim();
    const cacheKey = `universities:${isoCode}:${trimmedQuery || ''}`;

    const cached = this.getFromCache<UniversitySearchResultDto[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const filterParts: string[] = [`country_code:${isoCode}`];
    if (trimmedQuery && trimmedQuery.length > 0) {
      filterParts.push(`default.search:${trimmedQuery}`);
    }

    const url = this.buildUrl('/institutions', {
      filter: filterParts.join(','),
      per_page: 50,
    });

    const data = await this.fetchOpenAlex<{ results: any[] }>(url);
    const rawResults = data?.results || [];

    // Filter results to type = "education" where possible
    const educationInstitutions = rawResults.filter(
      (inst) => (inst.type || '').toLowerCase() === 'education',
    );
    const chosenList =
      educationInstitutions.length > 0 ? educationInstitutions : rawResults;

    const mapped: UniversitySearchResultDto[] = chosenList.map((inst) => ({
      id: this.extractCleanId(inst.id),
      name: inst.display_name || 'Unknown University',
      country: inst.country_code || isoCode,
      city: inst.geo?.city || null,
      worksCount: inst.works_count || 0,
      homepage_url: inst.homepage_url || null,
    }));

    // Sort by worksCount descending (bigger/more active universities first)
    mapped.sort((a, b) => b.worksCount - a.worksCount);

    this.setInCache(cacheKey, mapped);
    return mapped;
  }

  /**
   * Resolves a field name (e.g. "Machine Learning") to OpenAlex Topic IDs.
   * Fetches matching topics, sorts by works_count descending so active topics are prioritized,
   * and joins up to 3 top topic IDs with pipe '|' for OR filtering.
   * Caches topic ID lookups in memory.
   */
  async resolveTopicIds(field: string): Promise<string | null> {
    const normalized = field.trim().toLowerCase();
    if (!normalized) return null;

    if (this.topicIdCache.has(normalized)) {
      return this.topicIdCache.get(normalized)!;
    }

    try {
      const url = this.buildUrl('/topics', {
        search: normalized,
        per_page: 10,
      });

      const data = await this.fetchOpenAlex<{ results: any[] }>(url);
      const rawTopics = data?.results || [];
      if (rawTopics.length > 0) {
        // Sort topics by works_count descending to prefer well-populated, high-activity topics
        const sorted = [...rawTopics].sort(
          (a, b) => (b.works_count || 0) - (a.works_count || 0),
        );
        // Select up to 3 top active topics and join with pipe '|'
        const topicIds = sorted
          .slice(0, 3)
          .map((t) => this.extractCleanId(t.id))
          .filter(Boolean);

        if (topicIds.length > 0) {
          const combined = topicIds.join('|');
          this.topicIdCache.set(normalized, combined);
          return combined;
        }
      }
    } catch (err) {
      this.logger.warn(`Could not resolve topics for field "${field}": ${err}`);
    }

    return null;
  }

  /**
   * Backward-compatibility wrapper for resolveConceptId (maps to resolveTopicIds).
   */
  async resolveConceptId(field: string): Promise<string | null> {
    return this.resolveTopicIds(field);
  }

  /**
   * 2. searchProfessorsByInstitution:
   * Queries OpenAlex Authors API for an institution, filtered by research topic/field.
   * If topic-filtered search yields 0 results, gracefully falls back to institution-wide
   * top researchers sorted by works_count descending and flags usedFallback: true.
   */
  async searchProfessorsByInstitution(
    institutionId: string,
    field?: string,
    page = 1,
    perPage = 12,
  ): Promise<SearchProfessorsByInstitutionResultDto> {
    const cleanInstId = this.normalizeFilterId(institutionId);
    const trimmedField = field?.trim();
    const cacheKey = `professors:${cleanInstId}:${trimmedField || ''}:${page}:${perPage}`;

    const cached = this.getFromCache<SearchProfessorsByInstitutionResultDto>(cacheKey);
    if (cached) {
      return cached;
    }

    let topicIds: string | null = null;
    if (trimmedField) {
      topicIds = await this.resolveTopicIds(trimmedField);
    }

    let rawAuthors: any[] = [];
    let total = 0;
    let usedFallback = false;

    // 1. Try topic-filtered query first if topicIds was resolved
    if (topicIds) {
      const filter = `last_known_institutions.id:${cleanInstId},topics.id:${topicIds}`;
      const url = this.buildUrl('/authors', {
        filter,
        per_page: perPage,
        page,
        sort: 'works_count:desc',
      });

      try {
        const data = await this.fetchOpenAlex<{
          results: any[];
          meta?: { count: number };
        }>(url);
        rawAuthors = data?.results || [];
        total = data?.meta?.count ?? rawAuthors.length;
      } catch (err) {
        this.logger.warn(
          `Failed topic-filtered search for inst=${cleanInstId}, topics=${topicIds}: ${err}`,
        );
      }
    }

    // 2. Fallback: If no topic filter was provided OR topic filter returned 0 results,
    // query institution-only sorted by works_count desc.
    if (rawAuthors.length === 0) {
      if (topicIds) {
        usedFallback = true;
        this.logger.log(
          `No professors found with topic filter (${topicIds}) at ${cleanInstId}. Falling back to institution top researchers.`,
        );
      }

      const fallbackFilter = `last_known_institutions.id:${cleanInstId}`;
      const fallbackUrl = this.buildUrl('/authors', {
        filter: fallbackFilter,
        per_page: perPage,
        page,
        sort: 'works_count:desc',
      });

      const fallbackData = await this.fetchOpenAlex<{
        results: any[];
        meta?: { count: number };
      }>(fallbackUrl);

      rawAuthors = fallbackData?.results || [];
      total = fallbackData?.meta?.count ?? rawAuthors.length;
    }

    const professors: ProfessorSearchResultItemDto[] = rawAuthors.map((author) => {
      const lastInst = author.last_known_institutions?.[0];
      const topConcepts = (author.topics && author.topics.length > 0)
        ? author.topics
            .slice(0, 5)
            .map((t: any) => t.display_name || '')
            .filter(Boolean)
        : (author.x_concepts || [])
            .slice(0, 5)
            .map((c: any) => c.display_name || '')
            .filter(Boolean);

      return {
        openAlexId: this.extractCleanId(author.id),
        name: author.display_name || 'Unknown Faculty',
        institution: lastInst?.display_name || 'Unknown Institution',
        country: lastInst?.country_code || '',
        worksCount: author.works_count || 0,
        citedByCount: author.cited_by_count || 0,
        topConcepts,
      };
    });

    // Enrich with Semantic Scholar stats for all professors on the list page
    // Throttled to max ~10 concurrent requests at once
    const BATCH_SIZE = 10;
    for (let i = 0; i < professors.length; i += BATCH_SIZE) {
      const batch = professors.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map(async (prof) => {
          try {
            let scholarInfo: ScholarAuthorCacheEntry | null | undefined;
            if (this.scholarAuthorCache.has(prof.openAlexId)) {
              scholarInfo = this.scholarAuthorCache.get(prof.openAlexId);
            } else {
              scholarInfo = await this.searchSemanticScholarAuthor(
                prof.name,
                prof.institution,
              );
              this.scholarAuthorCache.set(prof.openAlexId, scholarInfo);
            }

            if (scholarInfo?.citationCount && scholarInfo.citationCount > prof.citedByCount) {
              prof.citedByCount = scholarInfo.citationCount;
            }
          } catch (err) {
            this.logger.warn(
              `Non-blocking Semantic Scholar enrichment failed for ${prof.name}: ${err}`,
            );
          }
        }),
      );
    }

    const result: SearchProfessorsByInstitutionResultDto = {
      professors,
      total,
      page,
      perPage,
      usedFallback,
    };

    this.setInCache(cacheKey, result);
    return result;
  }

  /**
   * Helper to retrieve Semantic Scholar API key.
   */
  private get semanticScholarApiKey(): string | null {
    const key = this.configService.get<string>('SEMANTIC_SCHOLAR_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  /**
   * Helper to normalize paper titles for reliable cross-source deduplication.
   */
  private normalizeTitle(title: string): string {
    return (title || '')
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Searches for a Semantic Scholar author profile.
   * Calls https://api.semanticscholar.org/graph/v1/author/search?query={encoded name}&fields=name,affiliations,hIndex,citationCount,paperCount
   * Matches best result by affiliation if provided else takes the first.
   * Returns { authorId, hIndex, citationCount } or null.
   */
  async searchSemanticScholarAuthor(
    professorName: string,
    affiliation?: string,
  ): Promise<ScholarAuthorCacheEntry | null> {
    if (!professorName?.trim()) {
      return null;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const url = `https://api.semanticscholar.org/graph/v1/author/search?query=${encodeURIComponent(
        professorName.trim(),
      )}&fields=name,affiliations,hIndex,citationCount,paperCount`;

      const headers: Record<string, string> = {
        Accept: 'application/json',
        'User-Agent': `Pursue-App (${this.contactEmail})`,
      };
      if (this.semanticScholarApiKey) {
        headers['x-api-key'] = this.semanticScholarApiKey;
      }

      const response = await fetch(url, { headers, signal: controller.signal });
      if (response.status === 429) {
        this.logger.warn('Semantic Scholar rate limit (429) encountered. Skipping author lookup.');
        return null;
      }

      if (!response.ok) {
        this.logger.warn(`Semantic Scholar author search failed with status: ${response.status}`);
        return null;
      }

      const data = await response.json();
      const authors: any[] = data?.data || [];
      if (authors.length === 0) {
        return null;
      }

      let matched = authors[0];
      if (affiliation && affiliation.trim().length > 0) {
        const cleanAffil = affiliation.trim().toLowerCase();
        const found = authors.find((a) => {
          const affs: string[] = Array.isArray(a.affiliations) ? a.affiliations : [];
          return affs.some((aff) => {
            const lowerAff = (aff || '').toLowerCase();
            return lowerAff.includes(cleanAffil) || cleanAffil.includes(lowerAff);
          });
        });
        if (found) {
          matched = found;
        }
      }

      if (!matched?.authorId) {
        return null;
      }

      return {
        authorId: String(matched.authorId),
        hIndex: typeof matched.hIndex === 'number' ? matched.hIndex : undefined,
        citationCount: typeof matched.citationCount === 'number' ? matched.citationCount : undefined,
      };
    } catch (err: unknown) {
      this.logger.warn(
        `Failed to search Semantic Scholar author (${professorName}): ${
          err instanceof Error ? err.message : err
        }`,
      );
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * Fetches recent articles for an author from Semantic Scholar graph API.
   * Calls https://api.semanticscholar.org/graph/v1/author/{authorId}/papers?fields=title,year,venue,url,citationCount&limit=10
   * Sorts results by year descending client-side.
   * Maps to { title, year, venue, url, citedByCount: citationCount, source: 'semantic_scholar' }.
   * Catches errors, returns empty array on failure — never throws.
   */
  async getSemanticScholarPapers(authorId: string): Promise<RecentPaperDto[]> {
    if (!authorId?.trim()) {
      return [];
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const url = `https://api.semanticscholar.org/graph/v1/author/${encodeURIComponent(
        authorId.trim(),
      )}/papers?fields=title,year,venue,url,citationCount&limit=10`;

      const headers: Record<string, string> = {
        Accept: 'application/json',
        'User-Agent': `Pursue-App (${this.contactEmail})`,
      };
      if (this.semanticScholarApiKey) {
        headers['x-api-key'] = this.semanticScholarApiKey;
      }

      const response = await fetch(url, { headers, signal: controller.signal });
      if (response.status === 429) {
        this.logger.warn('Semantic Scholar rate limit (429) encountered when fetching papers.');
        return [];
      }

      if (!response.ok) {
        this.logger.warn(`Semantic Scholar author papers failed with status: ${response.status}`);
        return [];
      }

      const data = await response.json();
      const rawPapers: any[] = Array.isArray(data?.data) ? data.data : [];
      // Sort results by year descending client-side
      rawPapers.sort((a: any, b: any) => (b.year || 0) - (a.year || 0));

      const papers: RecentPaperDto[] = rawPapers.slice(0, 10).map((p: any) => ({
        title: p.title || 'Untitled Publication',
        year: typeof p.year === 'number' ? p.year : null,
        venue: p.venue || null,
        url: p.url || null,
        citedByCount: typeof p.citationCount === 'number' ? p.citationCount : 0,
        source: 'semantic_scholar' as const,
      }));

      return papers;
    } catch (err: unknown) {
      this.logger.warn(
        `Failed to fetch Semantic Scholar papers for author ${authorId}: ${
          err instanceof Error ? err.message : err
        }`,
      );
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * 3. getProfessorProfile:
   * Retrieves author profile from OpenAlex, and enriches publication records by fetching
   * and merging Semantic Scholar papers.
   * Deduplicates by normalized title, preserves highest citation count, and tags source.
   */
  async getProfessorProfile(openAlexId: string): Promise<ProfessorProfileDto> {
    const cleanId = this.extractCleanId(openAlexId);
    const authorUrl = this.buildUrl(`/authors/${cleanId}`, {});

    const author = await this.fetchOpenAlex<any>(authorUrl);
    const lastInst = author?.last_known_institutions?.[0];

    const worksUrl = this.buildUrl('/works', {
      filter: `authorships.author.id:${cleanId}`,
      sort: 'publication_date:desc',
      per_page: 10,
    });

    let openAlexPapers: RecentPaperDto[] = [];
    try {
      const worksData = await this.fetchOpenAlex<{ results: any[] }>(worksUrl);
      const rawWorks = worksData?.results || [];

      openAlexPapers = rawWorks.map((work) => {
        const venue =
          work.primary_location?.source?.display_name ||
          work.host_venue?.display_name ||
          null;
        const url =
          work.primary_location?.landing_page_url ||
          work.doi ||
          null;

        return {
          title: work.display_name || work.title || 'Untitled Publication',
          year: work.publication_year || null,
          venue,
          url,
          citedByCount: work.cited_by_count || 0,
          source: 'openalex' as const,
        };
      });
    } catch (err) {
      this.logger.warn(`Could not fetch works for author ${cleanId}: ${err}`);
    }

    // Attempt to enrich with Semantic Scholar papers
    let scholarPapers: RecentPaperDto[] = [];
    try {
      const profName = author?.display_name;
      const affiliation = lastInst?.display_name;
      if (profName) {
        let scholarAuthor: ScholarAuthorCacheEntry | null | undefined;
        if (this.scholarAuthorCache.has(cleanId)) {
          scholarAuthor = this.scholarAuthorCache.get(cleanId);
        } else {
          scholarAuthor = await this.searchSemanticScholarAuthor(profName, affiliation);
          this.scholarAuthorCache.set(cleanId, scholarAuthor);
        }

        if (scholarAuthor?.authorId) {
          scholarPapers = await this.getSemanticScholarPapers(scholarAuthor.authorId);
        }
        if (scholarAuthor?.citationCount && scholarAuthor.citationCount > (author?.cited_by_count || 0)) {
          author.cited_by_count = scholarAuthor.citationCount;
        }
      }
    } catch (err: unknown) {
      this.logger.warn(
        `Non-blocking Semantic Scholar enrichment skipped: ${
          err instanceof Error ? err.message : err
        }`,
      );
    }

    // Merge both paper lists: dedupe by normalized title
    const paperMap = new Map<string, RecentPaperDto>();

    for (const paper of openAlexPapers) {
      const norm = this.normalizeTitle(paper.title);
      if (norm) {
        paperMap.set(norm, { ...paper, source: 'openalex' });
      }
    }

    for (const paper of scholarPapers) {
      const norm = this.normalizeTitle(paper.title);
      if (!norm) continue;

      const existing = paperMap.get(norm);
      if (existing) {
        existing.source = 'both';
        if ((paper.citedByCount || 0) > (existing.citedByCount || 0)) {
          existing.citedByCount = paper.citedByCount;
        }
        if (!existing.url && paper.url) {
          existing.url = paper.url;
        }
        if (!existing.venue && paper.venue) {
          existing.venue = paper.venue;
        }
        if (!existing.year && paper.year) {
          existing.year = paper.year;
        }
      } else {
        paperMap.set(norm, { ...paper, source: 'semantic_scholar' });
      }
    }

    const mergedPapers = Array.from(paperMap.values());
    mergedPapers.sort((a, b) => {
      if (a.year && b.year) {
        return b.year - a.year;
      }
      if (a.year) return -1;
      if (b.year) return 1;
      return (b.citedByCount || 0) - (a.citedByCount || 0);
    });

    const recentPapers = mergedPapers.slice(0, 10);

    const topConcepts = (author?.topics && author.topics.length > 0)
      ? author.topics
          .slice(0, 5)
          .map((t: any) => t.display_name || '')
          .filter(Boolean)
      : (author?.x_concepts || [])
          .slice(0, 5)
          .map((c: any) => c.display_name || '')
          .filter(Boolean);

    const websiteUrl =
      author?.homepage_url ||
      (author?.ids?.orcid
        ? author.ids.orcid.startsWith('http')
          ? author.ids.orcid
          : `https://orcid.org/${this.extractCleanId(author.ids.orcid)}`
        : null) ||
      (author?.orcid
        ? author.orcid.startsWith('http')
          ? author.orcid
          : `https://orcid.org/${author.orcid}`
        : null) ||
      lastInst?.homepage_url ||
      (cleanId ? `https://openalex.org/authors/${cleanId}` : null);

    return {
      openAlexId: cleanId,
      name: author?.display_name || 'Unknown Faculty',
      institution: lastInst?.display_name || 'Unknown Institution',
      country: lastInst?.country_code || '',
      websiteUrl,
      worksCount: author?.works_count || 0,
      citedByCount: author?.cited_by_count || 0,
      topConcepts,
      recentPapers,
    };
  }

  /**
   * 4. cacheProfessor:
   * Called when a student selects a professor.
   * Upserts the professor and papers into PostgreSQL and returns the local DB ID.
   * Persists paper source ('openalex' | 'semantic_scholar' | 'both').
   */
  async cacheProfessor(openAlexId: string): Promise<{ professorId: string }> {
    const profile = await this.getProfessorProfile(openAlexId);
    const cleanOpenAlexId = profile.openAlexId;

    // Upsert into Professor table
    const professor = await (this.prisma.professor as any).upsert({
      where: { openAlexId: cleanOpenAlexId },
      create: {
        openAlexId: cleanOpenAlexId,
        name: profile.name,
        university: profile.institution || 'Unknown Institution',
        country: profile.country || 'Unknown',
        websiteUrl: profile.websiteUrl,
        researchFields: profile.topConcepts,
        researchInterests: profile.topConcepts,
      },
      update: {
        name: profile.name,
        university: profile.institution || undefined,
        country: profile.country || undefined,
        websiteUrl: profile.websiteUrl || undefined,
        researchFields: profile.topConcepts,
        researchInterests: profile.topConcepts,
      },
    });

    // Upsert recent papers linked to this professor (dedupe by title + professorId)
    for (const paper of profile.recentPapers) {
      const existingPaper = await this.prisma.paper.findFirst({
        where: {
          professorId: professor.id,
          title: paper.title,
        },
      });

      if (existingPaper) {
        await this.prisma.paper.update({
          where: { id: existingPaper.id },
          data: {
            year: paper.year,
            venue: paper.venue,
            link: paper.url,
            citations: paper.citedByCount,
            source: paper.source || null,
          },
        });
      } else {
        await this.prisma.paper.create({
          data: {
            professorId: professor.id,
            title: paper.title,
            year: paper.year,
            venue: paper.venue,
            link: paper.url,
            citations: paper.citedByCount,
            source: paper.source || null,
          },
        });
      }
    }

    return { professorId: professor.id };
  }
}

