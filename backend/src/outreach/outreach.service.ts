import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { PrismaService } from '../prisma/prisma.service';
import { GmailService } from '../gmail/gmail.service';
import { UpdateOutreachDraftDto } from './dto';

import { LlmService } from '../llm/llm.service';

interface GeneratedEmailPayload {
  subject: string;
  body: string;
}

@Injectable()
export class OutreachService {
  private readonly logger = new Logger(OutreachService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly gmailService: GmailService,
    private readonly llmService: LlmService,
  ) {}

  /**
   * Generates email draft text using the shared 5-layer LLM fallback chain.
   */
  private async generateWithLlm(
    prompt: string,
    isRegenerate = false,
  ): Promise<GeneratedEmailPayload> {
    try {
      return await this.llmService.generateJson<GeneratedEmailPayload>(prompt, {
        isRegenerate,
        systemInstruction:
          'You are an expert academic outreach advisor. Output ONLY valid JSON: { "subject": "...", "body": "..." }',
      });
    } catch (err) {
      this.logger.error(`Failed to generate email draft: ${err instanceof Error ? err.message : err}`);
      throw new HttpException(
        "Couldn't generate a draft right now, try again",
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  /**
   * Builds the comprehensive personalization prompt following the 5-part structure and strict rules.
   */
  private buildPrompt(
    student: any,
    profile: any,
    professor: any,
    isRegenerate = false,
  ): string {
    const studentName = student.name || 'Applicant';
    const targetDegree = profile?.targetDegree?.trim() || 'Master by Research';
    const targetField =
      profile?.targetField?.trim() ||
      professor.researchFields?.[0] ||
      professor.researchInterests?.[0] ||
      'the research field';

    // Education context
    const latestEdu = profile?.education?.[0];
    const eduContext = latestEdu
      ? `${latestEdu.degree} in ${latestEdu.fieldOfStudy || 'relevant field'} at ${latestEdu.institution}`
      : 'undergraduate/graduate studies';

    // Top student project or publication
    const topProject = profile?.projects?.[0];
    const topPublication = profile?.publications?.[0];

    let studentWork = '';
    if (topProject) {
      studentWork = `Project "${topProject.title}": ${topProject.description || ''}${
        topProject.techStack?.length
          ? ` (Technologies/methods: ${topProject.techStack.join(', ')})`
          : ''
      }`;
    } else if (topPublication) {
      studentWork = `Publication "${topPublication.title}" (${topPublication.year || ''}, ${topPublication.venue || ''})`;
    } else if (profile?.headline || profile?.bio) {
      studentWork = `${profile.headline ? profile.headline + '. ' : ''}${profile.bio || ''}`;
    } else {
      studentWork = 'Academic coursework and research projects in the field';
    }

    // Skills
    const skillsList = (profile?.skills || []).slice(0, 6).join(', ');

    // Professor paper context (pick the top/recent paper)
    const papers = professor.papers || [];
    const topPaper = papers.length > 0 ? papers[0] : null;
    const paperTitle = topPaper?.title || '';
    const paperYear = topPaper?.year ? ` (${topPaper.year})` : '';
    const paperVenue = topPaper?.venue ? ` in ${topPaper.venue}` : '';
    const paperContext = topPaper
      ? `"${paperTitle}"${paperYear}${paperVenue}`
      : `Recent research in ${professor.researchInterests?.join(', ') || professor.researchFields?.join(', ') || targetField}`;

    // Determine professor salutation
    let profTitle = 'Prof.';
    if (professor.title && /Dr\./i.test(professor.title)) {
      profTitle = 'Dr.';
    }
    const nameParts = (professor.name || '').trim().split(' ');
    const lastName =
      nameParts.length > 1 ? nameParts[nameParts.length - 1] : professor.name;
    const salutation = `Dear ${profTitle} ${lastName},`;

    return `
You are an expert academic advisor writing a cold academic outreach email from a prospective student to a faculty member.
Write the email as natural, flowing connected prose. DO NOT include section headings, labels (such as "1. Introduction:" or "Project:"), bullet points, or brackets in the email text.

Write the email strictly following this EXACT 5-PART STRUCTURE:

1. INTRODUCTION:
State the student's name (${studentName}), their current degree and institution (${eduContext}), and the brief context of reaching out to explore prospective ${targetDegree} opportunities in ${targetField}.

2. PROJECT:
Describe the student's own project or research work: ${studentWork}. Explain what was investigated or built, the methodology or tools applied, and what it achieved or demonstrated.

3. CONNECTION TO PROFESSOR'S RESEARCH:
Relate the professor's research area to the student's interests or work, referencing ONE specific real paper of theirs: ${paperContext}. Mention the research METHODS used and the FINDINGS or results of their paper, then pivot directly to expressing genuine interest in conducting research under their supervision as a ${targetDegree} student.

4. RESEARCH GAP / FUTURE DIRECTION:
Identify a possible future research direction or open question in the broader field of ${targetField}. This must be an open question or next frontier in the wider field, NOT a criticism, limitation, or flaw in the professor's own paper.

5. CLOSING:
A short, direct ending statement. Ask plainly if they are taking new ${targetDegree} students or if they would be available for a brief conversation.

---

MANDATORY RULES YOU MUST STRICTLY ENFORCE:

Rule 1 (First Paragraph Flow): The first paragraph must flow as one connected thought. It must not read like separate disconnected facts stitched together.
Rule 2 (Logical Narrative Connection): Every paragraph must connect logically into the next. The email must read as one coherent, continuous narrative, not modular isolated blocks.
Rule 3 (Natural Tone and Sentence Length): Write in short, natural sentences. Avoid overly polished, "essay-like," or obviously AI-generated phrasing (e.g. do NOT use words like "esteemed", "delve", "testament", "pivotal", "beacon", "foster", "invaluable", or "I hope this email finds you well"). It must sound like a real, thoughtful student wrote it.
Rule 4 (Methods & Findings Framing, Never Criticize Paper): When discussing the professor's paper, mention the research METHODS used and the FINDINGS/results. NEVER point out a flaw, limitation, weakness, or gap in the professor's own paper. The research gap in step 4 must be about the broader field's open questions, not a critique of the professor's study.
Rule 5 (Exact Degree Terminology): Use the exact degree term "${targetDegree}". If "${targetDegree}" is "Master by Research", use the exact phrase "Master by Research" — do not default to generic "Master's" or "PhD".
Rule 6 (Honest Connections, No Fabricated Links): DO NOT force or fabricate an artificial link between the professor's paper topic and the student's project if they are not genuinely related. If they differ, state plainly that the student wants to work in ${targetField} without pretending their existing project is more related than it is.
Rule 7 (Direct Closing, Zero Flattery): The closing line must be plain and direct. DO NOT include extra flattery phrases like "I would greatly appreciate," "thank you so much," "it would be an immense honor," or similar over-polite padding. State the inquiry directly and end there.
Rule 8 (No Attachments or CV Mention): Do NOT mention sending, attaching, or reviewing a CV, resume, transcript, or project report anywhere in the email body. Completely omit any reference to attachments.
Rule 9 (Salutation & Sign-off):
- Salutation: "${salutation}"
- Sign-off: "Best regards," followed by "${studentName}".
${isRegenerate ? 'Rule 10 (Variation): Write a distinctly fresh variation with an alternative opening and phrasing while strictly respecting all preceding rules.' : ''}

STUDENT INFORMATION:
- Name: ${studentName}
- Current/Recent Education: ${eduContext}
- Target Degree: ${targetDegree}
- Target Research Field: ${targetField}
- Student's Top Work/Project: ${studentWork}
- Key Skills: ${skillsList || 'Computational analysis, programming, problem-solving'}

PROFESSOR INFORMATION:
- Name: ${professor.name}
- Title / Salutation: ${profTitle} ${lastName}
- University: ${professor.university}
- Department: ${professor.department || 'Department of Research'}
- Research Field / Interests: ${professor.researchInterests?.join(', ') || professor.researchFields?.join(', ') || targetField}
- Featured Paper to Reference: ${paperContext}

OUTPUT FORMAT:
Return ONLY a valid JSON object with EXACTLY this structure (no markdown fences, no explanatory preamble):
{
  "subject": "Concise, professional subject line specifying prospective ${targetDegree} inquiry",
  "body": "The complete email body text with paragraph line breaks."
}
`.trim();
  }

  /**
   * Helper to retrieve student with full profile relations.
   */
  private async getStudentWithProfile(studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        profile: {
          include: {
            education: { orderBy: { startDate: 'desc' } },
            experience: { orderBy: { startDate: 'desc' } },
            projects: { orderBy: { createdAt: 'desc' } },
            publications: { orderBy: { createdAt: 'desc' } },
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found');
    }

    return student;
  }

  /**
   * Helper to retrieve professor with cached papers.
   * Supports lookup by local UUID or OpenAlex ID.
   */
  private async getProfessorWithPapers(professorId: string) {
    let professor = await this.prisma.professor.findUnique({
      where: { id: professorId },
      include: {
        papers: { orderBy: { year: 'desc' } },
      },
    });

    if (!professor) {
      professor = await this.prisma.professor.findFirst({
        where: { openAlexId: professorId },
        include: {
          papers: { orderBy: { year: 'desc' } },
        },
      });
    }

    if (!professor) {
      throw new NotFoundException('Professor not found in academic directory');
    }

    return professor;
  }

  /**
   * 1. generateEmailDraft:
   * Generates a new personalized cold email draft and persists it to OutreachEmail table.
   */
  async generateEmailDraft(studentId: string, professorId: string) {
    const student = await this.getStudentWithProfile(studentId);
    const professor = await this.getProfessorWithPapers(professorId);

    const prompt = this.buildPrompt(student, student.profile, professor, false);
    const { subject, body } = await this.generateWithLlm(prompt, false);

    const outreachEmail = await this.prisma.outreachEmail.create({
      data: {
        studentId,
        professorId: professor.id,
        subject,
        body,
        status: 'drafted',
      },
      include: {
        professor: true,
      },
    });

    return {
      id: outreachEmail.id,
      subject: outreachEmail.subject,
      body: outreachEmail.body,
      status: outreachEmail.status,
      professorId: outreachEmail.professorId,
      generatedAt: outreachEmail.generatedAt,
      professor: {
        name: professor.name,
        university: professor.university,
        country: professor.country,
      },
    };
  }

  /**
   * 2. regenerateEmail:
   * Re-generates draft for an existing record with a fresh angle, updating subject and body.
   */
  async regenerateEmail(outreachEmailId: string, studentId: string) {
    const existing = await this.prisma.outreachEmail.findUnique({
      where: { id: outreachEmailId },
      include: {
        professor: {
          include: {
            papers: { orderBy: { year: 'desc' } },
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException('Outreach draft not found');
    }

    if (existing.studentId !== studentId) {
      throw new ForbiddenException('You do not have permission to modify this draft');
    }

    const student = await this.getStudentWithProfile(studentId);
    const prompt = this.buildPrompt(student, student.profile, existing.professor, true);
    const { subject, body } = await this.generateWithLlm(prompt, true);

    const updated = await this.prisma.outreachEmail.update({
      where: { id: outreachEmailId },
      data: {
        subject,
        body,
        generatedAt: new Date(),
      },
      include: {
        professor: true,
      },
    });

    return {
      id: updated.id,
      subject: updated.subject,
      body: updated.body,
      status: updated.status,
      professorId: updated.professorId,
      generatedAt: updated.generatedAt,
      lastEditedAt: updated.lastEditedAt,
      professor: {
        name: updated.professor.name,
        university: updated.professor.university,
        country: updated.professor.country,
      },
    };
  }

  /**
   * 3. updateDraft:
   * Saves student manual edits to subject and body.
   */
  async updateDraft(
    outreachEmailId: string,
    studentId: string,
    dto: UpdateOutreachDraftDto,
  ) {
    const existing = await this.prisma.outreachEmail.findUnique({
      where: { id: outreachEmailId },
    });

    if (!existing) {
      throw new NotFoundException('Outreach draft not found');
    }

    if (existing.studentId !== studentId) {
      throw new ForbiddenException('You do not have permission to modify this draft');
    }

    return this.prisma.outreachEmail.update({
      where: { id: outreachEmailId },
      data: {
        ...(dto.subject !== undefined && { subject: dto.subject.trim() }),
        ...(dto.body !== undefined && { body: dto.body.trim() }),
      },
      include: {
        professor: true,
      },
    });
  }

  /**
   * 4. getDraft:
   * Retrieves single draft, verifying student ownership.
   */
  async getDraft(outreachEmailId: string, studentId: string) {
    const draft = await this.prisma.outreachEmail.findUnique({
      where: { id: outreachEmailId },
      include: {
        professor: {
          include: {
            papers: {
              orderBy: { year: 'desc' },
              take: 5,
            },
          },
        },
      },
    });

    if (!draft) {
      throw new NotFoundException('Outreach draft not found');
    }

    if (draft.studentId !== studentId) {
      throw new ForbiddenException('You do not have access to this draft');
    }

    return draft;
  }

  /**
   * 5. markAsSent:
   * Updates status to "sent" and sets sentAt timestamp.
   */
  async markAsSent(outreachEmailId: string, studentId: string) {
    const existing = await this.prisma.outreachEmail.findUnique({
      where: { id: outreachEmailId },
    });

    if (!existing) {
      throw new NotFoundException('Outreach draft not found');
    }

    if (existing.studentId !== studentId) {
      throw new ForbiddenException('You do not have permission to modify this draft');
    }

    return this.prisma.outreachEmail.update({
      where: { id: outreachEmailId },
      data: {
        status: 'sent',
        sentAt: new Date(),
      },
      include: {
        professor: true,
      },
    });
  }

  /**
   * 6. sendViaGmail:
   * Verifies ownership, validates professor public email presence and student Gmail connection,
   * sends the email via GmailService, and records threadId & messageId on the OutreachEmail row.
   */
  async sendViaGmail(outreachEmailId: string, studentId: string) {
    const draft = await this.prisma.outreachEmail.findUnique({
      where: { id: outreachEmailId },
      include: {
        professor: true,
      },
    });

    if (!draft) {
      throw new NotFoundException('Outreach draft not found');
    }

    if (draft.studentId !== studentId) {
      throw new ForbiddenException('You do not have permission to send this draft');
    }

    const professorEmail = draft.professor?.email?.trim();
    if (!professorEmail) {
      throw new BadRequestException(
        "This professor doesn't have a public email on file, copy the draft and send manually instead",
      );
    }

    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      select: { isGmailConnected: true },
    });

    if (!student?.isGmailConnected) {
      throw new BadRequestException(
        'Please connect your Gmail account before sending emails directly.',
      );
    }

    const { messageId, threadId } = await this.gmailService.sendEmail(studentId, {
      to: professorEmail,
      subject: draft.subject,
      body: draft.body,
    });

    return this.prisma.outreachEmail.update({
      where: { id: outreachEmailId },
      data: {
        status: 'sent',
        sentAt: new Date(),
        gmailThreadId: threadId,
        gmailMessageId: messageId,
      },
      include: {
        professor: true,
      },
    });
  }

  /**
   * 7. listOutreach:
   * Retrieves outreach list and summary counts (total, drafted, sent, replied, noResponse, followUpsDue)
   * with calculated daysSinceSent and followUpDue flags.
   */
  async listOutreach(studentId: string, statusFilter?: string) {
    const allEmails = await this.prisma.outreachEmail.findMany({
      where: { studentId },
      include: {
        professor: true,
      },
      orderBy: { generatedAt: 'desc' },
    });

    const now = Date.now();
    const mapped = allEmails.map((item) => {
      let daysSinceSent: number | null = null;
      let followUpDue = false;

      if (item.sentAt) {
        const diffMs = now - new Date(item.sentAt).getTime();
        daysSinceSent = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        if (item.status === 'sent' && daysSinceSent >= 3 && !item.repliedAt) {
          followUpDue = true;
        }
      }

      return {
        ...item,
        daysSinceSent,
        followUpDue,
      };
    });

    const total = mapped.length;
    const drafted = mapped.filter((i) => i.status === 'drafted').length;
    const sent = mapped.filter((i) => i.status === 'sent').length;
    const replied = mapped.filter((i) => i.status === 'replied').length;
    const noResponse = mapped.filter((i) => i.status === 'no_response').length;
    const followUpsDue = mapped.filter((i) => i.followUpDue).length;

    let filtered = mapped;
    if (statusFilter && statusFilter !== 'all') {
      const lower = statusFilter.toLowerCase();
      if (lower === 'awaiting') {
        filtered = mapped.filter((i) => i.status === 'sent' && !i.repliedAt);
      } else if (lower === 'followupsdue' || lower === 'follow_ups_due') {
        filtered = mapped.filter((i) => i.followUpDue);
      } else if (lower === 'no_response' || lower === 'noresponse') {
        filtered = mapped.filter((i) => i.status === 'no_response');
      } else {
        filtered = mapped.filter((i) => i.status.toLowerCase() === lower);
      }
    }

    return {
      list: filtered,
      total,
      drafted,
      sent,
      replied,
      noResponse,
      followUpsDue,
    };
  }

  /**
   * 8. markReplied:
   * Manually sets status to "replied" and records repliedAt timestamp.
   */
  async markReplied(outreachEmailId: string, studentId: string) {
    const existing = await this.prisma.outreachEmail.findUnique({
      where: { id: outreachEmailId },
    });

    if (!existing) {
      throw new NotFoundException('Outreach email not found');
    }

    if (existing.studentId !== studentId) {
      throw new ForbiddenException('You do not have permission to modify this outreach record');
    }

    return this.prisma.outreachEmail.update({
      where: { id: outreachEmailId },
      data: {
        status: 'replied',
        repliedAt: new Date(),
      },
      include: {
        professor: true,
      },
    });
  }

  /**
   * 9. markNoResponse:
   * Sets status to "no_response".
   */
  async markNoResponse(outreachEmailId: string, studentId: string) {
    const existing = await this.prisma.outreachEmail.findUnique({
      where: { id: outreachEmailId },
    });

    if (!existing) {
      throw new NotFoundException('Outreach email not found');
    }

    if (existing.studentId !== studentId) {
      throw new ForbiddenException('You do not have permission to modify this outreach record');
    }

    return this.prisma.outreachEmail.update({
      where: { id: outreachEmailId },
      data: {
        status: 'no_response',
      },
      include: {
        professor: true,
      },
    });
  }

  /**
   * 10. markFollowUpSent:
   * Marks follow-up as sent, updating sentAt to now and resetting status to "sent".
   */
  async markFollowUpSent(outreachEmailId: string, studentId: string) {
    const existing = await this.prisma.outreachEmail.findUnique({
      where: { id: outreachEmailId },
    });

    if (!existing) {
      throw new NotFoundException('Outreach email not found');
    }

    if (existing.studentId !== studentId) {
      throw new ForbiddenException('You do not have permission to modify this outreach record');
    }

    return this.prisma.outreachEmail.update({
      where: { id: outreachEmailId },
      data: {
        status: 'sent',
        sentAt: new Date(),
      },
      include: {
        professor: true,
      },
    });
  }
}
