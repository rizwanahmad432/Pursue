import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ProfessorDetailDto,
  ProfessorListItemDto,
  SearchProfessorsDto,
  SearchProfessorsResultDto,
  SuggestedUniversityDto,
} from './dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProfessorService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Searches professors and returns list items with top 2 most recent papers.
   * Query uses include: { papers: { orderBy: { year: 'desc' }, take: 2 } }
   * to keep list view payload lightweight.
   * Supports both substring and exact university matching.
   */
  async search(dto: SearchProfessorsDto = {}): Promise<SearchProfessorsResultDto> {
    const page = dto.page && dto.page > 0 ? dto.page : 1;
    const limit = dto.limit && dto.limit > 0 ? dto.limit : 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ProfessorWhereInput = {};

    if (dto.query && dto.query.trim().length > 0) {
      const q = dto.query.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { university: { contains: q, mode: 'insensitive' } },
        { department: { contains: q, mode: 'insensitive' } },
        { researchInterests: { has: q } },
        { researchFields: { has: q } },
      ];
    }

    const exactUni = dto.exactUniversity?.trim();
    if (exactUni && exactUni.length > 0 && exactUni !== 'true') {
      where.university = { equals: exactUni, mode: 'insensitive' };
    } else if (dto.university && dto.university.trim().length > 0) {
      const u = dto.university.trim();
      const isExact =
        dto.exact === true ||
        dto.exactMatch === true ||
        String(dto.exactMatch) === 'true' ||
        String(dto.exact) === 'true' ||
        exactUni === 'true';
      if (isExact) {
        where.university = { equals: u, mode: 'insensitive' };
      } else {
        where.university = { contains: u, mode: 'insensitive' };
      }
    }

    if (dto.country && dto.country.trim().length > 0) {
      where.country = { contains: dto.country.trim(), mode: 'insensitive' };
    }

    if (dto.department && dto.department.trim().length > 0) {
      where.department = { contains: dto.department.trim(), mode: 'insensitive' };
    }

    const fieldFilter = (dto.field || dto.researchInterest)?.trim();
    if (fieldFilter && fieldFilter.length > 0) {
      where.OR = [
        ...(where.OR || []),
        { researchInterests: { has: fieldFilter } },
        { researchFields: { has: fieldFilter } },
      ];
    }

    const [total, professors] = await Promise.all([
      this.prisma.professor.count({ where }),
      this.prisma.professor.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          papers: {
            orderBy: { year: 'desc' },
            take: 2,
            select: {
              id: true,
              title: true,
              year: true,
              venue: true,
              link: true,
            },
          },
        },
      }),
    ]);

    const formattedProfessors: ProfessorListItemDto[] = professors.map((prof) => ({
      id: prof.id,
      name: prof.name,
      email: prof.email,
      university: prof.university,
      country: prof.country,
      department: prof.department,
      title: prof.title,
      bio: prof.bio,
      photoUrl: prof.photoUrl,
      websiteUrl:
        prof.websiteUrl ||
        (prof.openAlexId ? `https://openalex.org/authors/${prof.openAlexId}` : null),
      googleScholarUrl: prof.googleScholarUrl,
      researchInterests: prof.researchInterests,
      researchFields:
        prof.researchFields && prof.researchFields.length > 0
          ? prof.researchFields
          : prof.researchInterests,
      recentPapers: prof.papers.map((p) => ({
        id: p.id,
        title: p.title,
        year: p.year,
        venue: p.venue,
        link: p.link,
      })),
      createdAt: prof.createdAt,
      updatedAt: prof.updatedAt,
    }));

    return {
      professors: formattedProfessors,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Retrieves full professor profile by ID including university, country, department,
   * and ALL cached papers ordered by year descending.
   */
  async findById(id: string): Promise<ProfessorDetailDto> {
    const prof = await this.prisma.professor.findUnique({
      where: { id },
      include: {
        papers: {
          orderBy: { year: 'desc' },
        },
      },
    });

    if (!prof) {
      throw new NotFoundException(`Professor with ID "${id}" not found`);
    }

    return {
      id: prof.id,
      name: prof.name,
      email: prof.email,
      university: prof.university,
      country: prof.country,
      department: prof.department,
      title: prof.title,
      bio: prof.bio,
      photoUrl: prof.photoUrl,
      websiteUrl:
        prof.websiteUrl ||
        (prof.openAlexId ? `https://openalex.org/authors/${prof.openAlexId}` : null),
      googleScholarUrl: prof.googleScholarUrl,
      researchInterests: prof.researchInterests,
      researchFields:
        prof.researchFields && prof.researchFields.length > 0
          ? prof.researchFields
          : prof.researchInterests,
      recentPapers: prof.papers.slice(0, 2).map((p) => ({
        id: p.id,
        title: p.title,
        year: p.year,
        venue: p.venue,
        link: p.link,
      })),
      papers: prof.papers.map((p) => ({
        id: p.id,
        professorId: p.professorId,
        title: p.title,
        year: p.year,
        venue: p.venue,
        link: p.link,
        abstract: p.abstract,
        citations: p.citations,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })),
      createdAt: prof.createdAt,
      updatedAt: prof.updatedAt,
    };
  }

  /**
   * Suggests universities matched against student target country, field, and profile skills.
   * Groups matching professors by university, computes relevance score, and returns ranked list
   * sorted by matchingProfessorCount descending.
   */
  async suggestUniversities(params: {
    country?: string;
    field?: string;
    studentSkills?: string[];
  }): Promise<SuggestedUniversityDto[]> {
    const country = params.country?.trim();
    const targetField = params.field?.trim().toLowerCase();
    const studentSkills = (params.studentSkills || [])
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 0);

    const where: Prisma.ProfessorWhereInput = {};

    if (country) {
      where.country = { equals: country, mode: 'insensitive' };
    }

    const professors = await this.prisma.professor.findMany({
      where,
      select: {
        id: true,
        name: true,
        university: true,
        country: true,
        researchFields: true,
        researchInterests: true,
      },
    });

    const hasFilterCriteria = Boolean(targetField || studentSkills.length > 0);

    interface UniversityBucket {
      university: string;
      professors: Array<{
        id: string;
        name: string;
        fields: string[];
        hasExactFieldMatch: boolean;
        hasPartialFieldMatch: boolean;
        matchedSkillsCount: number;
        score: number;
      }>;
      allFieldsFreq: Map<string, number>;
    }

    const uniMap = new Map<string, UniversityBucket>();

    for (const prof of professors) {
      const rawFields = [
        ...(prof.researchFields || []),
        ...(prof.researchInterests || []),
      ];
      const fields = Array.from(
        new Set(rawFields.map((f) => f.trim()).filter((f) => f.length > 0)),
      );

      let isMatch = false;
      let hasExactFieldMatch = false;
      let hasPartialFieldMatch = false;
      let matchedSkillsCount = 0;

      if (!hasFilterCriteria) {
        isMatch = true;
      } else {
        if (targetField) {
          hasExactFieldMatch = fields.some(
            (f) => f.toLowerCase() === targetField,
          );
          if (hasExactFieldMatch) {
            isMatch = true;
          } else {
            hasPartialFieldMatch = fields.some(
              (f) =>
                f.toLowerCase().includes(targetField) ||
                targetField.includes(f.toLowerCase()),
            );
            if (hasPartialFieldMatch) {
              isMatch = true;
            }
          }
        }

        if (studentSkills.length > 0) {
          const matchedSkills = studentSkills.filter((skill) =>
            fields.some((f) => {
              const fLower = f.toLowerCase();
              return (
                fLower === skill ||
                fLower.includes(skill) ||
                skill.includes(fLower)
              );
            }),
          );
          matchedSkillsCount = matchedSkills.length;
          if (matchedSkillsCount > 0) {
            isMatch = true;
          }
        }
      }

      if (!isMatch) {
        continue;
      }

      let profScore = 1;
      if (hasExactFieldMatch) profScore += 10;
      else if (hasPartialFieldMatch) profScore += 5;
      profScore += matchedSkillsCount * 2;

      let bucket = uniMap.get(prof.university);
      if (!bucket) {
        bucket = {
          university: prof.university,
          professors: [],
          allFieldsFreq: new Map<string, number>(),
        };
        uniMap.set(prof.university, bucket);
      }

      bucket.professors.push({
        id: prof.id,
        name: prof.name,
        fields,
        hasExactFieldMatch,
        hasPartialFieldMatch,
        matchedSkillsCount,
        score: profScore,
      });

      for (const f of fields) {
        bucket.allFieldsFreq.set(f, (bucket.allFieldsFreq.get(f) || 0) + 1);
      }
    }

    const results: Array<SuggestedUniversityDto & { relevanceScore: number }> = [];

    for (const bucket of uniMap.values()) {
      const matchingProfessorCount = bucket.professors.length;
      const relevanceScore = bucket.professors.reduce(
        (sum, p) => sum + p.score,
        0,
      );

      // Union of researchFields across matched professors at that university, deduped, capped at 5
      const sortedFields = Array.from(bucket.allFieldsFreq.entries())
        .sort(([fieldA, freqA], [fieldB, freqB]) => {
          const aExact = targetField && fieldA.toLowerCase() === targetField ? 1 : 0;
          const bExact = targetField && fieldB.toLowerCase() === targetField ? 1 : 0;
          if (aExact !== bExact) return bExact - aExact;
          return freqB - freqA;
        })
        .map(([f]) => f);

      results.push({
        university: bucket.university,
        matchingProfessorCount,
        topResearchFields: sortedFields.slice(0, 5),
        relevanceScore,
      });
    }

    results.sort((a, b) => {
      if (b.matchingProfessorCount !== a.matchingProfessorCount) {
        return b.matchingProfessorCount - a.matchingProfessorCount;
      }
      return b.relevanceScore - a.relevanceScore;
    });

    return results.map(({ university, matchingProfessorCount, topResearchFields }) => ({
      university,
      matchingProfessorCount,
      topResearchFields,
    }));
  }

  /**
   * Helper that retrieves a student's profile (targetCountry, targetField, skills),
   * merges with the provided query parameters, and executes suggestUniversities.
   */
  async suggestUniversitiesForStudent(
    studentId: string,
    query: { country?: string; field?: string },
  ): Promise<SuggestedUniversityDto[]> {
    const profile = await this.prisma.studentProfile.findUnique({
      where: { studentId },
      select: {
        targetCountry: true,
        targetField: true,
        skills: true,
      },
    });

    const country = query.country?.trim() || profile?.targetCountry || undefined;
    const field = query.field?.trim() || profile?.targetField || undefined;
    const studentSkills = profile?.skills || [];

    return this.suggestUniversities({
      country,
      field,
      studentSkills,
    });
  }
}
