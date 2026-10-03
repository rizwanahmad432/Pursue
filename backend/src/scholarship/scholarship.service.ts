import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { LlmService } from '../llm/llm.service';
import { GmailService } from '../gmail/gmail.service';

export interface RawScholarshipResult {
  title: string;
  link: string;
  snippet: string;
}

export interface ExtractedScholarshipAi {
  summary: string | null;
  deadline: string | null;
}

interface GeneratedEmailPayload {
  subject: string;
  body: string;
}

@Injectable()
export class ScholarshipService implements OnModuleInit {
  private readonly logger = new Logger(ScholarshipService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly llmService: LlmService,
    private readonly gmailService: GmailService,
  ) {}

  /**
   * Logs masked Search config at startup.
   */
  onModuleInit() {
    const apiKey = this.googleSearchApiKey;
    const cx = this.googleSearchEngineId;
    const maskedKey = apiKey ? `${apiKey.slice(0, 8)}...` : '(not set)';
    const maskedCx = cx ? `${cx.slice(0, 6)}...` : '(not set)';
    const maskedSerp = this.serpApiKey ? `${this.serpApiKey.slice(0, 8)}...` : '(not set)';
    this.logger.log(
      `[Config] GOOGLE_SEARCH_API_KEY=${maskedKey}  GOOGLE_SEARCH_ENGINE_ID=${maskedCx}  SERPAPI_KEY=${maskedSerp}`,
    );
  }

  private get googleSearchApiKey(): string | null {
    const key = this.configService.get<string>('GOOGLE_SEARCH_API_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  private get googleSearchEngineId(): string | null {
    const cx = this.configService.get<string>('GOOGLE_SEARCH_ENGINE_ID');
    return cx && cx.trim().length > 0 ? cx.trim() : null;
  }

  private get serpApiKey(): string | null {
    const key = this.configService.get<string>('SERPAPI_KEY');
    return key && key.trim().length > 0 ? key.trim() : null;
  }

  /**
   * Retrieves scholarship preferences for a student.
   */
  async getPreferences(studentId: string) {
    if (!studentId) {
      return { degreeLevels: [], preferencesSet: false };
    }
    const profile = await this.prisma.studentProfile.findUnique({
      where: { studentId },
      select: {
        scholarshipDegreeLevels: true,
        scholarshipPreferencesSet: true,
      },
    });

    return {
      degreeLevels: profile?.scholarshipDegreeLevels || [],
      preferencesSet: profile?.scholarshipPreferencesSet || false,
    };
  }

  /**
   * Saves scholarship preferences (degree levels) for a student and marks preferencesSet = true.
   */
  async setPreferences(studentId: string, degreeLevels: string[]) {
    if (!studentId) {
      throw new NotFoundException('Student ID is required');
    }

    const cleanDegrees = Array.from(
      new Set(
        (degreeLevels || [])
          .map((d) => (typeof d === 'string' ? d.trim() : ''))
          .filter(Boolean),
      ),
    );

    const profile = await this.prisma.studentProfile.upsert({
      where: { studentId },
      update: {
        scholarshipDegreeLevels: cleanDegrees,
        scholarshipPreferencesSet: true,
      },
      create: {
        studentId,
        scholarshipDegreeLevels: cleanDegrees,
        scholarshipPreferencesSet: true,
      },
    });

    return {
      degreeLevels: profile.scholarshipDegreeLevels,
      preferencesSet: profile.scholarshipPreferencesSet,
    };
  }

  /**
   * Searches for scholarships using Google Custom Search API or SerpApi fallback.
   * Query format: "{degree} scholarship {field} {country} 2026"
   * Returns an array of { title, link, snippet }, or empty array on failure — never throws.
   */
  async searchScholarships(
    country: string,
    field: string,
    degree: string,
  ): Promise<RawScholarshipResult[]> {
    const trimmedDegree = (degree || '').trim();
    const trimmedField = (field || '').trim();
    const trimmedCountry = (country || '').trim();

    const queryParts = [trimmedDegree, 'scholarship', trimmedField, trimmedCountry, '2026']
      .filter((part) => part.length > 0);
    const query = queryParts.join(' ');

    // 1. Try Google Custom Search API if configured
    const apiKey = this.googleSearchApiKey;
    const cx = this.googleSearchEngineId;

    if (apiKey && cx) {
      try {
        const results = await this.searchWithGoogleCustomSearch(query, apiKey, cx);
        if (results.length > 0) {
          return results;
        }
      } catch (err) {
        this.logger.warn(`Google Custom Search attempt failed: ${err instanceof Error ? err.message : err}`);
      }
    }

    // 2. Fallback to SerpApi Google search
    const serpKey = this.serpApiKey;
    if (serpKey) {
      try {
        const results = await this.searchWithSerpApi(query, serpKey);
        if (results.length > 0) {
          return results;
        }
      } catch (err) {
        this.logger.warn(`SerpApi search attempt failed: ${err instanceof Error ? err.message : err}`);
      }
    }

    this.logger.warn(`No search provider succeeded for query: "${query}".`);
    return [];
  }

  private async searchWithGoogleCustomSearch(
    query: string,
    apiKey: string,
    cx: string,
  ): Promise<RawScholarshipResult[]> {
    const url = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(
      apiKey,
    )}&cx=${encodeURIComponent(cx)}&q=${encodeURIComponent(query)}&num=10`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorBody = '';
        try { errorBody = await response.text(); } catch { /* ignore */ }
        this.logger.warn(
          `Google Custom Search API status ${response.status} for "${query}": ${errorBody.slice(0, 300)}`,
        );
        return [];
      }

      const data = await response.json();
      const items: any[] = Array.isArray(data?.items) ? data.items : [];

      return items
        .filter((item) => item?.link && typeof item.link === 'string')
        .map((item) => ({
          title: item.title || 'Scholarship Opportunity',
          link: item.link.trim(),
          snippet: item.snippet || '',
        }));
    } finally {
      clearTimeout(timeout);
    }
  }

  private async searchWithSerpApi(
    query: string,
    apiKey: string,
  ): Promise<RawScholarshipResult[]> {
    const url = `https://serpapi.com/search.json?engine=google&q=${encodeURIComponent(
      query,
    )}&api_key=${encodeURIComponent(apiKey)}&num=10`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorBody = '';
        try { errorBody = await response.text(); } catch { /* ignore */ }
        this.logger.warn(
          `SerpApi status ${response.status} for "${query}": ${errorBody.slice(0, 300)}`,
        );
        return [];
      }

      const data = await response.json();
      const organicResults: any[] = Array.isArray(data?.organic_results) ? data.organic_results : [];

      return organicResults
        .filter((item) => item?.link && typeof item.link === 'string')
        .map((item) => ({
          title: item.title || 'Scholarship Opportunity',
          link: item.link.trim(),
          snippet: item.snippet || item.snippet_highlighted_words?.join(' ') || '',
        }));
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * Extracts AI summary and application deadline using the shared 5-layer LLM fallback chain.
   */
  async extractAiSummaryAndDeadline(
    title: string,
    snippet: string,
    degreeLevel: string,
    field: string,
    country: string,
  ): Promise<ExtractedScholarshipAi> {
    const prompt = `Given this scholarship search result, extract:
(1) a 1-2 sentence clear summary of what the scholarship offers and who it's for,
(2) the application deadline if mentioned (format as a readable date string like "May 15, 2026" or "Rolling", or null if not mentioned in the snippet).
If the snippet does not contain enough info for a deadline, return null — do not fabricate or guess a date.

Title: ${title}
Snippet: ${snippet}
Degree Level: ${degreeLevel}
Field: ${field}
Country: ${country}

Return ONLY valid JSON matching this schema:
{
  "summary": "1-2 sentence clear summary here",
  "deadline": "Month DD, YYYY or null"
}`;

    try {
      const parsed = await this.llmService.generateJson<any>(prompt, {
        systemInstruction:
          'You are an AI assistant that extracts scholarship details. Return strictly valid JSON with summary and deadline.',
      });

      const summary =
        typeof parsed?.summary === 'string' && parsed.summary.trim().length > 0
          ? parsed.summary.trim()
          : null;
      let deadline =
        typeof parsed?.deadline === 'string' && parsed.deadline.trim().length > 0
          ? parsed.deadline.trim()
          : null;

      if (
        deadline &&
        (deadline.toLowerCase() === 'null' ||
          deadline.toLowerCase() === 'n/a' ||
          deadline.toLowerCase() === 'none' ||
          deadline.toLowerCase() === 'not mentioned')
      ) {
        deadline = null;
      }

      return { summary, deadline };
    } catch (err) {
      this.logger.debug(
        `AI extraction failed for "${title}": ${err instanceof Error ? err.message : err}`,
      );
      return { summary: null, deadline: null };
    }
  }

  /**
   * Finds and stores new scholarship matches for a student.
   * Runs searches per degree level in scholarshipDegreeLevels (or fallback targetDegree).
   * Generates AI summary & deadline extraction for each result.
   */
  async findMatchesForStudent(studentId: string) {
    if (!studentId) return [];

    const profile = await this.prisma.studentProfile.findUnique({
      where: { studentId },
      select: {
        targetDegree: true,
        targetField: true,
        targetCountry: true,
        scholarshipDegreeLevels: true,
      },
    });

    if (!profile || !profile.targetField?.trim() || !profile.targetCountry?.trim()) {
      this.logger.debug(
        `Student ${studentId} is missing targetField or targetCountry. Skipping scholarship search.`,
      );
      return [];
    }

    const { targetField, targetCountry } = profile;

    // Determine degree levels to search
    let degreeLevels: string[] = [];
    if (
      Array.isArray(profile.scholarshipDegreeLevels) &&
      profile.scholarshipDegreeLevels.length > 0
    ) {
      degreeLevels = profile.scholarshipDegreeLevels.filter((d) => d && d.trim().length > 0);
    } else if (profile.targetDegree?.trim()) {
      degreeLevels = [profile.targetDegree.trim()];
    }

    if (degreeLevels.length === 0) {
      this.logger.debug(
        `Student ${studentId} has no degree levels configured for scholarship search.`,
      );
      return [];
    }

    const newMatches = [];

    for (const degreeLevel of degreeLevels) {
      const searchResults = await this.searchScholarships(
        targetCountry.trim(),
        targetField.trim(),
        degreeLevel.trim(),
      );

      for (const item of searchResults) {
        const existing = await this.prisma.scholarshipMatch.findFirst({
          where: {
            studentId,
            sourceUrl: item.link,
          },
        });

        if (!existing) {
          const rawDescription =
            item.snippet?.trim() ||
            item.title?.trim() ||
            `Scholarship opportunity in ${targetField} for ${degreeLevel} in ${targetCountry}.`;

          // AI Extraction for summary and deadline
          const aiResult = await this.extractAiSummaryAndDeadline(
            item.title,
            item.snippet,
            degreeLevel,
            targetField,
            targetCountry,
          );

          const match = await this.prisma.scholarshipMatch.create({
            data: {
              studentId,
              title: item.title,
              description: rawDescription,
              aiSummary: aiResult.summary || null,
              deadline: aiResult.deadline || null,
              scholarshipDegreeLevel: degreeLevel,
              sourceUrl: item.link,
              country: targetCountry,
              field: targetField,
              degree: degreeLevel,
            },
          });
          newMatches.push(match);
        }
      }
    }

    this.logger.log(
      `Saved ${newMatches.length} new matches across ${degreeLevels.length} degree levels for student ${studentId}.`,
    );

    return newMatches;
  }

  /**
   * Returns all scholarship matches for a student, newest first, excluding dismissed ones by default.
   */
  async getStudentMatches(studentId: string, includeDismissed = false) {
    return this.prisma.scholarshipMatch.findMany({
      where: {
        studentId,
        ...(includeDismissed ? {} : { isDismissed: false }),
      },
      orderBy: {
        foundAt: 'desc',
      },
    });
  }

  /**
   * Marks a scholarship match as read (ownership-checked).
   */
  async markAsRead(id: string, studentId: string) {
    const match = await this.prisma.scholarshipMatch.findFirst({
      where: { id, studentId },
    });

    if (!match) {
      throw new NotFoundException('Scholarship match not found.');
    }

    return this.prisma.scholarshipMatch.update({
      where: { id },
      data: { isRead: true },
    });
  }

  /**
   * Dismisses a scholarship match (ownership-checked).
   */
  async dismiss(id: string, studentId: string) {
    const match = await this.prisma.scholarshipMatch.findFirst({
      where: { id, studentId },
    });

    if (!match) {
      throw new NotFoundException('Scholarship match not found.');
    }

    return this.prisma.scholarshipMatch.update({
      where: { id },
      data: { isDismissed: true },
    });
  }

  // ─── SCHOLARSHIP APPLICATION EMAIL DRAFTS ──────────────────────────────────

  private buildScholarshipEmailPrompt(
    match: any,
    student: any,
    profile: any,
  ): string {
    const studentName = student?.name || 'Student';
    const headline = profile?.headline || '';
    const bio = profile?.bio || '';
    const targetDegree =
      profile?.targetDegree || match.degree || match.scholarshipDegreeLevel || '';
    const targetField = profile?.targetField || match.field || '';
    const skills = Array.isArray(profile?.skills) ? profile.skills.slice(0, 8).join(', ') : '';

    const latestEdu = profile?.education?.[0]
      ? `${profile.education[0].degree} in ${profile.education[0].fieldOfStudy || 'relevant discipline'} from ${profile.education[0].institution}`
      : '';

    const latestExp = profile?.experience?.[0]
      ? `${profile.experience[0].role} at ${profile.experience[0].company}`
      : '';

    const latestProject = profile?.projects?.[0]
      ? `${profile.projects[0].title}: ${profile.projects[0].description?.slice(0, 120) || ''}`
      : '';

    const latestPub = profile?.publications?.[0]
      ? `"${profile.publications[0].title}" (${profile.publications[0].venue || ''} ${profile.publications[0].year || ''})`
      : '';

    const scholarshipTitle = match.title;
    const scholarshipOverview = match.aiSummary || match.description || '';
    const scholarshipCountry = match.country || '';
    const scholarshipDegree = match.scholarshipDegreeLevel || match.degree || '';
    const deadline = match.deadline ? `Deadline: ${match.deadline}` : 'Deadline: Not specified';

    return `You are an expert academic advisor writing a concise, professional scholarship inquiry and application letter on behalf of a student.

STUDENT PROFILE:
- Name: ${studentName}
- Target Degree: ${targetDegree}
- Target Field: ${targetField}
- Headline: ${headline}
- Academic Background: ${latestEdu}
- Relevant Experience: ${latestExp}
- Key Project: ${latestProject}
- Publication: ${latestPub}
- Core Skills: ${skills}
- Summary: ${bio}

SCHOLARSHIP OPPORTUNITY:
- Scholarship Name: ${scholarshipTitle}
- Details: ${scholarshipOverview}
- Degree Level: ${scholarshipDegree}
- Country/Institution: ${scholarshipCountry}
- ${deadline}
- Source: ${match.sourceUrl}

STRICT WRITING RULES:
1. Write a professional, personalized application inquiry email addressed to the Scholarship Committee / Selection Officer.
2. Explicitly mention the specific scholarship by name ("${scholarshipTitle}").
3. Connect the student's academic background, achievements, and aspirations directly with the opportunity.
4. If a deadline is mentioned (${match.deadline ? match.deadline : 'none'}), reference it naturally to demonstrate awareness and readiness.
5. Inquire about key application requirements, necessary documents, or next steps.
6. Length: Under ~180 words.
7. Tone: Confident, respectful, concise, and natural (no robotic clichés, no hyperbolic flattery in closing, no storytelling melodrama, crisp connected flowing paragraphs).
8. Sign off with:
Best regards,
${studentName}

Output ONLY valid JSON matching this schema:
{
  "subject": "Clear, professional subject line including scholarship name and student name",
  "body": "Complete email body text formatted with standard line breaks"
}`;
  }

  /**
   * Generates a new scholarship inquiry/application email draft.
   */
  async generateScholarshipEmail(studentId: string, scholarshipMatchId: string) {
    const match = await this.prisma.scholarshipMatch.findFirst({
      where: { id: scholarshipMatchId, studentId },
    });

    if (!match) {
      throw new NotFoundException('Scholarship match not found.');
    }

    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        profile: {
          include: {
            education: { orderBy: { startDate: 'desc' } },
            experience: { orderBy: { startDate: 'desc' } },
            projects: true,
            publications: true,
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student account not found.');
    }

    const prompt = this.buildScholarshipEmailPrompt(match, student, student.profile);

    const generated = await this.llmService.generateJson<GeneratedEmailPayload>(prompt, {
      isRegenerate: false,
      systemInstruction:
        'You are an expert academic advisor. Output ONLY valid JSON with subject and body.',
    });

    const subject = (generated?.subject || '').trim();
    const body = (generated?.body || '').trim();

    if (!subject || !body) {
      throw new BadRequestException('Generated email content was incomplete. Please try again.');
    }

    const draft = await this.prisma.scholarshipEmailDraft.create({
      data: {
        studentId,
        scholarshipMatchId,
        subject,
        body,
        status: 'drafted',
      },
      include: {
        scholarshipMatch: true,
      },
    });

    return draft;
  }

  /**
   * Regenerates an existing scholarship email draft with higher variation temperature.
   */
  async regenerateScholarshipEmail(draftId: string, studentId: string) {
    const existingDraft = await this.prisma.scholarshipEmailDraft.findFirst({
      where: { id: draftId, studentId },
      include: { scholarshipMatch: true },
    });

    if (!existingDraft) {
      throw new NotFoundException('Scholarship email draft not found.');
    }

    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        profile: {
          include: {
            education: { orderBy: { startDate: 'desc' } },
            experience: { orderBy: { startDate: 'desc' } },
            projects: true,
            publications: true,
          },
        },
      },
    });

    const prompt = this.buildScholarshipEmailPrompt(
      existingDraft.scholarshipMatch,
      student,
      student?.profile,
    );

    const generated = await this.llmService.generateJson<GeneratedEmailPayload>(prompt, {
      isRegenerate: true,
      systemInstruction:
        'You are an expert academic advisor. Output ONLY valid JSON with subject and body.',
    });

    const subject = (generated?.subject || '').trim();
    const body = (generated?.body || '').trim();

    if (!subject || !body) {
      throw new BadRequestException('Regenerated email content was incomplete. Please try again.');
    }

    return this.prisma.scholarshipEmailDraft.update({
      where: { id: draftId },
      data: {
        subject,
        body,
      },
      include: {
        scholarshipMatch: true,
      },
    });
  }

  /**
   * Fetches a specific scholarship email draft (ownership-checked).
   */
  async getScholarshipEmailDraft(draftId: string, studentId: string) {
    const draft = await this.prisma.scholarshipEmailDraft.findFirst({
      where: { id: draftId, studentId },
      include: {
        scholarshipMatch: true,
      },
    });

    if (!draft) {
      throw new NotFoundException('Scholarship email draft not found.');
    }

    return draft;
  }

  /**
   * Updates an existing scholarship email draft (subject/body manual edit).
   */
  async updateScholarshipEmailDraft(
    draftId: string,
    studentId: string,
    data: { subject?: string; body?: string },
  ) {
    const existing = await this.prisma.scholarshipEmailDraft.findFirst({
      where: { id: draftId, studentId },
    });

    if (!existing) {
      throw new NotFoundException('Scholarship email draft not found.');
    }

    return this.prisma.scholarshipEmailDraft.update({
      where: { id: draftId },
      data: {
        ...(data.subject !== undefined ? { subject: data.subject.trim() } : {}),
        ...(data.body !== undefined ? { body: data.body.trim() } : {}),
      },
      include: {
        scholarshipMatch: true,
      },
    });
  }

  /**
   * Manually marks a scholarship email draft as sent.
   */
  async markScholarshipEmailSent(draftId: string, studentId: string) {
    const existing = await this.prisma.scholarshipEmailDraft.findFirst({
      where: { id: draftId, studentId },
    });

    if (!existing) {
      throw new NotFoundException('Scholarship email draft not found.');
    }

    return this.prisma.scholarshipEmailDraft.update({
      where: { id: draftId },
      data: { status: 'sent' },
      include: {
        scholarshipMatch: true,
      },
    });
  }

  /**
   * Sends the scholarship email draft via connected Gmail to a specified recipient.
   */
  async sendViaGmail(draftId: string, studentId: string, toEmail: string) {
    if (!toEmail || typeof toEmail !== 'string' || !toEmail.trim()) {
      throw new BadRequestException('Recipient email address is required.');
    }

    const draft = await this.prisma.scholarshipEmailDraft.findFirst({
      where: { id: draftId, studentId },
      include: { scholarshipMatch: true },
    });

    if (!draft) {
      throw new NotFoundException('Scholarship email draft not found.');
    }

    // Send email using GmailService
    await this.gmailService.sendEmail(studentId, {
      to: toEmail.trim(),
      subject: draft.subject,
      body: draft.body,
    });

    const updated = await this.prisma.scholarshipEmailDraft.update({
      where: { id: draftId },
      data: { status: 'sent' },
      include: { scholarshipMatch: true },
    });

    return {
      message: 'Scholarship email sent successfully via Gmail!',
      draft: updated,
    };
  }

  /**
   * Scheduled cron job: Runs daily at 6:00 AM.
   */
  @Cron(CronExpression.EVERY_DAY_AT_6AM)
  async handleDailyScholarshipSearch() {
    this.logger.log('Starting daily scheduled scholarship finder scan...');

    try {
      const eligibleProfiles = await this.prisma.studentProfile.findMany({
        where: {
          targetField: { not: null },
          targetCountry: { not: null },
        },
        select: {
          studentId: true,
          targetDegree: true,
          targetField: true,
          targetCountry: true,
          scholarshipDegreeLevels: true,
        },
      });

      const validProfiles = eligibleProfiles.filter(
        (p) =>
          p.targetField?.trim() &&
          p.targetCountry?.trim() &&
          (p.scholarshipDegreeLevels?.length > 0 || p.targetDegree?.trim()),
      );

      const MAX_DAILY_STUDENTS = 90;
      if (validProfiles.length > MAX_DAILY_STUDENTS) {
        this.logger.warn(
          `Daily scholarship search: ${validProfiles.length} eligible students found. Processing first ${MAX_DAILY_STUDENTS} to protect quota.`,
        );
      }

      const toProcess = validProfiles.slice(0, MAX_DAILY_STUDENTS);

      for (let i = 0; i < toProcess.length; i++) {
        const profile = toProcess[i];
        try {
          await this.findMatchesForStudent(profile.studentId);
        } catch (err) {
          this.logger.error(
            `Error finding scholarships for student ${profile.studentId}: ${
              err instanceof Error ? err.message : err
            }`,
          );
        }

        // 500ms delay between students
        if (i < toProcess.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }

      this.logger.log(
        `Completed daily scholarship search for ${toProcess.length} students.`,
      );
    } catch (err) {
      this.logger.error(
        `Daily scholarship search cron job failed: ${
          err instanceof Error ? err.message : err
        }`,
      );
    }
  }
}
