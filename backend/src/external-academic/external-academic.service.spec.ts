import { Test, TestingModule } from '@nestjs/testing';
import { ExternalAcademicService } from './external-academic.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { HttpException, HttpStatus } from '@nestjs/common';

describe('ExternalAcademicService', () => {
  let service: ExternalAcademicService;
  let prisma: {
    professor: {
      upsert: jest.Mock;
    };
    paper: {
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
  };
  let configService: {
    get: jest.Mock;
  };

  const originalFetch = global.fetch;

  beforeEach(async () => {
    prisma = {
      professor: {
        upsert: jest.fn(),
      },
      paper: {
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };

    configService = {
      get: jest.fn((key: string) => {
        if (key === 'OPENALEX_CONTACT_EMAIL') return 'test@pursue.app';
        return null;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExternalAcademicService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<ExternalAcademicService>(ExternalAcademicService);
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.clearAllMocks();
  });

  describe('searchUniversities', () => {
    it('queries OpenAlex institutions by country code and returns sorted education institutions', async () => {
      const mockApiResponse = {
        results: [
          {
            id: 'https://openalex.org/I12345',
            display_name: 'Technical University of Munich',
            country_code: 'DE',
            type: 'education',
            works_count: 50000,
            homepage_url: 'https://www.tum.de',
            geo: { city: 'Munich' },
          },
          {
            id: 'https://openalex.org/I67890',
            display_name: 'Ludwig Maximilian University',
            country_code: 'DE',
            type: 'education',
            works_count: 65000,
            homepage_url: 'https://www.lmu.de',
            geo: { city: 'Munich' },
          },
        ],
      };

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => mockApiResponse,
      } as any);

      const results = await service.searchUniversities('Germany');

      expect(global.fetch).toHaveBeenCalled();
      const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0];
      expect(decodeURIComponent(calledUrl)).toContain('country_code:DE');
      expect(decodeURIComponent(calledUrl)).toContain('mailto=test@pursue.app');

      expect(results).toHaveLength(2);
      // Sorted by worksCount descending
      expect(results[0].id).toBe('I67890');
      expect(results[0].name).toBe('Ludwig Maximilian University');
      expect(results[0].worksCount).toBe(65000);
      expect(results[1].id).toBe('I12345');
    });

    it('returns cached results on subsequent identical calls', async () => {
      const mockApiResponse = {
        results: [
          {
            id: 'https://openalex.org/I1',
            display_name: 'University 1',
            country_code: 'US',
            type: 'education',
            works_count: 1000,
          },
        ],
      };

      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => mockApiResponse,
      } as any);

      const firstCall = await service.searchUniversities('US', 'tech');
      const secondCall = await service.searchUniversities('US', 'tech');

      expect(firstCall).toEqual(secondCall);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('throws 503 SERVICE_UNAVAILABLE when OpenAlex fetch fails', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 500,
      } as any);

      await expect(service.searchUniversities('US')).rejects.toThrow(HttpException);
      await expect(service.searchUniversities('US')).rejects.toMatchObject({
        status: HttpStatus.SERVICE_UNAVAILABLE,
      });
    });
  });

  describe('searchProfessorsByInstitution', () => {
    it('resolves field to topics and queries authors by institution and topics', async () => {
      const mockTopicResponse = {
        results: [
          {
            id: 'https://openalex.org/T11948',
            display_name: 'Machine Learning in Materials Science',
            works_count: 120000,
          },
          {
            id: 'https://openalex.org/T12072',
            display_name: 'Machine Learning and Algorithms',
            works_count: 35000,
          },
        ],
      };

      const mockAuthorsResponse = {
        meta: { count: 42 },
        results: [
          {
            id: 'https://openalex.org/A5023888371',
            display_name: 'Dr. Jane Smith',
            works_count: 120,
            cited_by_count: 4500,
            last_known_institutions: [
              {
                id: 'https://openalex.org/I12345',
                display_name: 'Stanford University',
                country_code: 'US',
              },
            ],
            topics: [
              { display_name: 'Machine Learning and Algorithms' },
              { display_name: 'Computer Vision' },
            ],
          },
        ],
      };

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('/topics')) {
          return Promise.resolve({
            ok: true,
            json: async () => mockTopicResponse,
          });
        }
        if (url.includes('/authors')) {
          return Promise.resolve({
            ok: true,
            json: async () => mockAuthorsResponse,
          });
        }
        return Promise.reject(new Error('Unknown url'));
      });

      const res = await service.searchProfessorsByInstitution('I12345', 'Machine Learning', 1, 12);

      expect(res.total).toBe(42);
      expect(res.usedFallback).toBe(false);
      expect(res.professors).toHaveLength(1);
      expect(res.professors[0].openAlexId).toBe('A5023888371');
      expect(res.professors[0].name).toBe('Dr. Jane Smith');
      expect(res.professors[0].institution).toBe('Stanford University');
      expect(res.professors[0].topConcepts).toContain('Machine Learning and Algorithms');
    });

    it('falls back to institution-only search when topic returns no authors', async () => {
      const mockTopicResponse = {
        results: [
          {
            id: 'https://openalex.org/T99999',
            display_name: 'Niche Topic',
            works_count: 50,
          },
        ],
      };

      const mockFallbackResponse = {
        meta: { count: 10 },
        results: [
          {
            id: 'https://openalex.org/A111',
            display_name: 'Top University Scholar',
            works_count: 300,
            cited_by_count: 15000,
            last_known_institutions: [
              { id: 'https://openalex.org/I12345', display_name: 'Stanford University' },
            ],
            topics: [{ display_name: 'Physics' }],
          },
        ],
      };

      let authorsCallCount = 0;
      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('/topics')) {
          return Promise.resolve({ ok: true, json: async () => mockTopicResponse });
        }
        if (url.includes('/authors')) {
          authorsCallCount++;
          if (authorsCallCount === 1) {
            // First call with topic filter yields 0 authors
            return Promise.resolve({ ok: true, json: async () => ({ results: [], meta: { count: 0 } }) });
          }
          // Second call (fallback) returns institution-wide top researchers
          return Promise.resolve({ ok: true, json: async () => mockFallbackResponse });
        }
        return Promise.reject(new Error('Unknown url'));
      });

      const res = await service.searchProfessorsByInstitution('I12345', 'Niche Field', 1, 12);

      expect(res.usedFallback).toBe(true);
      expect(res.professors).toHaveLength(1);
      expect(res.professors[0].name).toBe('Top University Scholar');
    });
  });

  describe('getProfessorProfile and cacheProfessor', () => {
    it('fetches full author details and works, then caches to PostgreSQL database', async () => {
      const mockAuthorResponse = {
        id: 'https://openalex.org/A999',
        display_name: 'Prof. Alan Turing',
        works_count: 50,
        cited_by_count: 20000,
        last_known_institutions: [
          {
            id: 'https://openalex.org/I100',
            display_name: 'Cambridge University',
            country_code: 'GB',
          },
        ],
        x_concepts: [{ display_name: 'Computer science' }, { display_name: 'Cryptography' }],
      };

      const mockWorksResponse = {
        results: [
          {
            id: 'https://openalex.org/W1',
            display_name: 'On Computable Numbers',
            publication_year: 1936,
            cited_by_count: 10000,
            primary_location: {
              source: { display_name: 'Proceedings of LMS' },
              landing_page_url: 'https://doi.org/10.1112/plms/s2-42.1.230',
            },
          },
        ],
      };

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('/authors/A999')) {
          return Promise.resolve({
            ok: true,
            json: async () => mockAuthorResponse,
          });
        }
        if (url.includes('/works')) {
          return Promise.resolve({
            ok: true,
            json: async () => mockWorksResponse,
          });
        }
        return Promise.reject(new Error(`Unexpected url: ${url}`));
      });

      prisma.professor.upsert.mockResolvedValue({
        id: 'local-prof-uuid-123',
        openAlexId: 'A999',
        name: 'Prof. Alan Turing',
      });

      prisma.paper.findFirst.mockResolvedValue(null);
      prisma.paper.create.mockResolvedValue({ id: 'paper-1' });

      const result = await service.cacheProfessor('A999');

      expect(result).toEqual({ professorId: 'local-prof-uuid-123' });
      expect(prisma.professor.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { openAlexId: 'A999' },
          create: expect.objectContaining({
            openAlexId: 'A999',
            name: 'Prof. Alan Turing',
            university: 'Cambridge University',
            country: 'GB',
          }),
        }),
      );
      expect(prisma.paper.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            professorId: 'local-prof-uuid-123',
            title: 'On Computable Numbers',
            year: 1936,
            source: 'openalex',
          }),
        }),
      );
    });

    it('merges Semantic Scholar papers with OpenAlex, dedupes titles and preserves higher citation counts', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'SEMANTIC_SCHOLAR_API_KEY') return 'mock-semantic-key';
        return null;
      });

      const mockAuthorResponse = {
        id: 'https://openalex.org/A1',
        display_name: 'Geoffrey Hinton',
        works_count: 300,
        cited_by_count: 500000,
        last_known_institutions: [{ display_name: 'University of Toronto', country_code: 'CA' }],
        x_concepts: [{ display_name: 'Deep learning' }],
      };

      const mockOpenAlexWorks = {
        results: [
          {
            id: 'https://openalex.org/W1',
            display_name: 'Deep Learning',
            publication_year: 2015,
            cited_by_count: 50000,
            primary_location: { source: { display_name: 'Nature' }, landing_page_url: 'https://nature.com/dl' },
          },
          {
            id: 'https://openalex.org/W2',
            display_name: 'Dropout: A Simple Way to Prevent Neural Networks from Overfitting',
            publication_year: 2014,
            cited_by_count: 40000,
            primary_location: { source: { display_name: 'JMLR' } },
          },
        ],
      };

      const mockScholarSearchResponse = {
        data: [
          {
            authorId: 'semantic-hinton-1',
            name: 'Geoffrey Hinton',
            affiliations: ['University of Toronto'],
            hIndex: 120,
            citationCount: 600000,
          },
        ],
      };

      const mockScholarPapersResponse = {
        data: [
          {
            title: 'Deep learning', // exact same title (lowercase/punctuation stripped)
            year: 2015,
            venue: 'Nature 521',
            citationCount: 75000, // higher citation count in Semantic Scholar!
            url: 'https://semanticscholar.org/paper/123',
          },
          {
            title: 'Capsule Networks with Dynamic Routing',
            year: 2017,
            venue: 'NeurIPS',
            citationCount: 6000,
            url: 'https://arxiv.org/abs/1710.09829',
          },
        ],
      };

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('/authors/A1')) {
          return Promise.resolve({ ok: true, json: async () => mockAuthorResponse });
        }
        if (url.includes('/works')) {
          return Promise.resolve({ ok: true, json: async () => mockOpenAlexWorks });
        }
        if (url.includes('/author/search')) {
          return Promise.resolve({ ok: true, json: async () => mockScholarSearchResponse });
        }
        if (url.includes('/author/semantic-hinton-1/papers')) {
          return Promise.resolve({ ok: true, json: async () => mockScholarPapersResponse });
        }
        return Promise.reject(new Error(`Unexpected url: ${url}`));
      });

      const profile = await service.getProfessorProfile('A1');

      // Total papers should be 3 (Deep Learning merged, Dropout from OpenAlex, Capsule Networks from Semantic Scholar)
      expect(profile.recentPapers).toHaveLength(3);

      const deepLearning = profile.recentPapers.find((p) => p.title.toLowerCase().includes('deep learning'));
      expect(deepLearning).toBeDefined();
      expect(deepLearning?.source).toBe('both');
      // Should have merged the higher citation count from Semantic Scholar (75000 vs 50000)
      expect(deepLearning?.citedByCount).toBe(75000);

      const dropout = profile.recentPapers.find((p) => p.title.includes('Dropout'));
      expect(dropout?.source).toBe('openalex');

      const capsule = profile.recentPapers.find((p) => p.title.includes('Capsule'));
      expect(capsule?.source).toBe('semantic_scholar');

      // Sorted by year descending (2017, 2015, 2014)
      expect(profile.recentPapers[0].year).toBe(2017);
      expect(profile.recentPapers[1].year).toBe(2015);
      expect(profile.recentPapers[2].year).toBe(2014);
    });

    it('gracefully degrades to OpenAlex-only when Semantic Scholar encounters a 429 rate limit', async () => {
      configService.get.mockImplementation((key: string) => {
        if (key === 'SEMANTIC_SCHOLAR_API_KEY') return 'mock-semantic-key';
        return null;
      });

      const mockAuthorResponse = {
        id: 'https://openalex.org/A2',
        display_name: 'Dr. Example',
        last_known_institutions: [{ display_name: 'MIT' }],
      };

      const mockOpenAlexWorks = {
        results: [
          {
            title: 'Sample OpenAlex Paper',
            publication_year: 2023,
            cited_by_count: 10,
          },
        ],
      };

      global.fetch = jest.fn().mockImplementation((url: string) => {
        if (url.includes('/authors/A2')) {
          return Promise.resolve({ ok: true, json: async () => mockAuthorResponse });
        }
        if (url.includes('/works')) {
          return Promise.resolve({ ok: true, json: async () => mockOpenAlexWorks });
        }
        if (url.includes('/author/search')) {
          return Promise.resolve({ status: 429, ok: false });
        }
        return Promise.reject(new Error(`Unexpected url: ${url}`));
      });

      const profile = await service.getProfessorProfile('A2');

      expect(profile.recentPapers).toHaveLength(1);
      expect(profile.recentPapers[0].title).toBe('Sample OpenAlex Paper');
      expect(profile.recentPapers[0].source).toBe('openalex');
    });
  });
});

