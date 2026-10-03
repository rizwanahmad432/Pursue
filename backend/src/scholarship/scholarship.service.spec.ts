import { Test, TestingModule } from '@nestjs/testing';
import { ScholarshipService } from './scholarship.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { NotFoundException } from '@nestjs/common';

describe('ScholarshipService', () => {
  let service: ScholarshipService;
  let prisma: any;
  let configService: any;

  const mockPrisma = {
    studentProfile: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    scholarshipMatch: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'GOOGLE_SEARCH_API_KEY') return 'test_api_key';
      if (key === 'GOOGLE_SEARCH_ENGINE_ID') return 'test_cx_id';
      return null;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScholarshipService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<ScholarshipService>(ScholarshipService);
    prisma = module.get<PrismaService>(PrismaService);
    configService = module.get<ConfigService>(ConfigService);

    jest.clearAllMocks();
  });

  describe('searchScholarships', () => {
    it('returns empty array if API key or CX is missing', async () => {
      mockConfigService.get.mockReturnValueOnce(null);
      const results = await service.searchScholarships('USA', 'AI', 'PhD');
      expect(results).toEqual([]);
    });

    it('handles successful Google Custom Search response', async () => {
      const mockResponse = {
        items: [
          {
            title: 'PhD Fellowship in AI',
            link: 'https://example.com/fellowship',
            snippet: 'Full scholarship covering tuition and stipend.',
          },
        ],
      };

      global.fetch = jest.fn().mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValueOnce(mockResponse),
      });

      const results = await service.searchScholarships('USA', 'AI', 'PhD');
      expect(results).toHaveLength(1);
      expect(results[0].title).toBe('PhD Fellowship in AI');
      expect(results[0].link).toBe('https://example.com/fellowship');
    });

    it('returns empty array and never throws when Google API fails or times out', async () => {
      global.fetch = jest.fn().mockRejectedValueOnce(new Error('Network error'));
      const results = await service.searchScholarships('USA', 'AI', 'PhD');
      expect(results).toEqual([]);
    });
  });

  describe('findMatchesForStudent', () => {
    it('returns early if student profile is incomplete', async () => {
      mockPrisma.studentProfile.findUnique.mockResolvedValueOnce({
        targetDegree: 'Master',
        targetField: null,
        targetCountry: 'Germany',
      });

      const matches = await service.findMatchesForStudent('student-1');
      expect(matches).toEqual([]);
    });

    it('fetches search results, dedupes, and creates new scholarship matches', async () => {
      mockPrisma.studentProfile.findUnique.mockResolvedValueOnce({
        targetDegree: 'MS',
        targetField: 'Robotics',
        targetCountry: 'Canada',
      });

      jest.spyOn(service, 'searchScholarships').mockResolvedValueOnce([
        {
          title: 'Canada Robotics Award',
          link: 'https://canada.edu/robotics',
          snippet: 'Award for outstanding robotics research.',
        },
      ]);

      mockPrisma.scholarshipMatch.findFirst.mockResolvedValueOnce(null);
      mockPrisma.scholarshipMatch.create.mockResolvedValueOnce({
        id: 'match-1',
        studentId: 'student-1',
        title: 'Canada Robotics Award',
        description: 'Award for outstanding robotics research.',
        sourceUrl: 'https://canada.edu/robotics',
        country: 'Canada',
        field: 'Robotics',
        degree: 'MS',
        foundAt: new Date(),
        isRead: false,
        isDismissed: false,
      });

      const matches = await service.findMatchesForStudent('student-1');
      expect(matches).toHaveLength(1);
      expect(prisma.scholarshipMatch.create).toHaveBeenCalledWith({
        data: {
          studentId: 'student-1',
          title: 'Canada Robotics Award',
          description: 'Award for outstanding robotics research.',
          sourceUrl: 'https://canada.edu/robotics',
          country: 'Canada',
          field: 'Robotics',
          degree: 'MS',
        },
      });
    });

    it('skips creation if match already exists for student and URL', async () => {
      mockPrisma.studentProfile.findUnique.mockResolvedValueOnce({
        targetDegree: 'PhD',
        targetField: 'Biology',
        targetCountry: 'UK',
      });

      jest.spyOn(service, 'searchScholarships').mockResolvedValueOnce([
        {
          title: 'UK Bio Grant',
          link: 'https://uk.edu/grant',
          snippet: 'Research grant.',
        },
      ]);

      mockPrisma.scholarshipMatch.findFirst.mockResolvedValueOnce({ id: 'existing-match' });

      const matches = await service.findMatchesForStudent('student-1');
      expect(matches).toHaveLength(0);
      expect(prisma.scholarshipMatch.create).not.toHaveBeenCalled();
    });
  });

  describe('getStudentMatches', () => {
    it('returns matches excluding dismissed by default', async () => {
      mockPrisma.scholarshipMatch.findMany.mockResolvedValueOnce([{ id: 'm1' }]);

      const res = await service.getStudentMatches('student-1', false);
      expect(res).toEqual([{ id: 'm1' }]);
      expect(prisma.scholarshipMatch.findMany).toHaveBeenCalledWith({
        where: {
          studentId: 'student-1',
          isDismissed: false,
        },
        orderBy: { foundAt: 'desc' },
      });
    });

    it('includes dismissed when requested', async () => {
      mockPrisma.scholarshipMatch.findMany.mockResolvedValueOnce([{ id: 'm1' }, { id: 'm2' }]);

      const res = await service.getStudentMatches('student-1', true);
      expect(res).toHaveLength(2);
      expect(prisma.scholarshipMatch.findMany).toHaveBeenCalledWith({
        where: {
          studentId: 'student-1',
        },
        orderBy: { foundAt: 'desc' },
      });
    });
  });

  describe('markAsRead & dismiss', () => {
    it('marks as read when owned by student', async () => {
      mockPrisma.scholarshipMatch.findFirst.mockResolvedValueOnce({ id: 'm1', studentId: 'student-1' });
      mockPrisma.scholarshipMatch.update.mockResolvedValueOnce({ id: 'm1', isRead: true });

      const res = await service.markAsRead('m1', 'student-1');
      expect(res.isRead).toBe(true);
    });

    it('throws NotFoundException if match not found or not owned', async () => {
      mockPrisma.scholarshipMatch.findFirst.mockResolvedValueOnce(null);

      await expect(service.markAsRead('m1', 'other-student')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('dismisses match when owned by student', async () => {
      mockPrisma.scholarshipMatch.findFirst.mockResolvedValueOnce({ id: 'm1', studentId: 'student-1' });
      mockPrisma.scholarshipMatch.update.mockResolvedValueOnce({ id: 'm1', isDismissed: true });

      const res = await service.dismiss('m1', 'student-1');
      expect(res.isDismissed).toBe(true);
    });
  });

  describe('handleDailyScholarshipSearch cron', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('processes eligible students and caps at MAX_DAILY_STUDENTS', async () => {
      const eligible = Array.from({ length: 95 }, (_, i) => ({
        studentId: `student-${i}`,
        targetDegree: 'Master',
        targetField: 'CS',
        targetCountry: 'USA',
      }));

      mockPrisma.studentProfile.findMany.mockResolvedValueOnce(eligible);
      const findSpy = jest.spyOn(service, 'findMatchesForStudent').mockResolvedValue([]);

      const promise = service.handleDailyScholarshipSearch();
      await jest.runAllTimersAsync();
      await promise;

      // Should only process 90
      expect(findSpy).toHaveBeenCalledTimes(90);
    });
  });
});
