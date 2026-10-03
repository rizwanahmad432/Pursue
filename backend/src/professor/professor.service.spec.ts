import { Test, TestingModule } from '@nestjs/testing';
import { ProfessorService } from './professor.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ProfessorService', () => {
  let service: ProfessorService;
  let prisma: {
    professor: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      count: jest.Mock;
    };
    studentProfile: {
      findUnique: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      professor: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
      },
      studentProfile: {
        findUnique: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfessorService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<ProfessorService>(ProfessorService);
  });

  describe('suggestUniversities', () => {
    it('groups professors by university, ranks by matching count, and caps topResearchFields to 5', async () => {
      const mockProfessors = [
        {
          id: 'prof-1',
          name: 'Dr. Elena Rostova',
          university: 'Stanford University',
          country: 'United States',
          researchFields: ['Machine Learning', 'Computer Vision', 'Robotics'],
          researchInterests: ['Machine Learning', 'Computer Vision', 'Robotics'],
        },
        {
          id: 'prof-2',
          name: 'Prof. Marcus Vance',
          university: 'MIT',
          country: 'United States',
          researchFields: ['Artificial Intelligence', 'Natural Language Processing', 'Machine Learning'],
          researchInterests: ['Artificial Intelligence', 'Natural Language Processing', 'Machine Learning'],
        },
        {
          id: 'prof-3',
          name: 'Prof. Second Stanford',
          university: 'Stanford University',
          country: 'United States',
          researchFields: ['Machine Learning', 'Deep Learning', 'Data Science', 'AI Systems', 'Computer Systems', 'NLP'],
          researchInterests: [],
        },
      ];

      prisma.professor.findMany.mockResolvedValue(mockProfessors);

      const result = await service.suggestUniversities({
        country: 'United States',
        field: 'Machine Learning',
        studentSkills: ['Python'],
      });

      expect(prisma.professor.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { country: { equals: 'United States', mode: 'insensitive' } },
        }),
      );

      // Stanford has 2 matching professors, MIT has 1
      expect(result).toHaveLength(2);
      expect(result[0].university).toBe('Stanford University');
      expect(result[0].matchingProfessorCount).toBe(2);
      expect(result[0].topResearchFields.length).toBeLessThanOrEqual(5);
      expect(result[0].topResearchFields).toContain('Machine Learning');

      expect(result[1].university).toBe('MIT');
      expect(result[1].matchingProfessorCount).toBe(1);
    });
  });

  describe('suggestUniversitiesForStudent', () => {
    it('pulls student profile preferences and skills when query params are omitted', async () => {
      prisma.studentProfile.findUnique.mockResolvedValue({
        targetCountry: 'United States',
        targetField: 'Robotics',
        skills: ['ROS', 'Reinforcement Learning'],
      });

      prisma.professor.findMany.mockResolvedValue([
        {
          id: 'prof-cmu',
          name: 'Prof. David Chen',
          university: 'Carnegie Mellon University',
          country: 'United States',
          researchFields: ['Robotics', 'Reinforcement Learning'],
          researchInterests: ['Robotics'],
        },
      ]);

      const result = await service.suggestUniversitiesForStudent('student-1', {});

      expect(prisma.studentProfile.findUnique).toHaveBeenCalledWith({
        where: { studentId: 'student-1' },
        select: {
          targetCountry: true,
          targetField: true,
          skills: true,
        },
      });

      expect(result).toHaveLength(1);
      expect(result[0].university).toBe('Carnegie Mellon University');
    });
  });

  describe('search with exact university matching', () => {
    it('applies exact university filter when exactMatch is true', async () => {
      prisma.professor.count.mockResolvedValue(1);
      prisma.professor.findMany.mockResolvedValue([]);

      await service.search({
        university: 'Stanford University',
        exactMatch: true,
      });

      expect(prisma.professor.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            university: { equals: 'Stanford University', mode: 'insensitive' },
          }),
        }),
      );
    });

    it('applies contains filter when exactMatch is not set', async () => {
      prisma.professor.count.mockResolvedValue(1);
      prisma.professor.findMany.mockResolvedValue([]);

      await service.search({
        university: 'Stanford',
      });

      expect(prisma.professor.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            university: { contains: 'Stanford', mode: 'insensitive' },
          }),
        }),
      );
    });
  });
});
