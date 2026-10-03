import { Test, TestingModule } from '@nestjs/testing';
import { ScholarshipController } from './scholarship.controller';
import { ScholarshipService } from './scholarship.service';

describe('ScholarshipController', () => {
  let controller: ScholarshipController;
  let service: any;

  const mockScholarshipService = {
    getStudentMatches: jest.fn(),
    findMatchesForStudent: jest.fn(),
    markAsRead: jest.fn(),
    dismiss: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScholarshipController],
      providers: [
        { provide: ScholarshipService, useValue: mockScholarshipService },
      ],
    }).compile();

    controller = module.get<ScholarshipController>(ScholarshipController);
    service = module.get<ScholarshipService>(ScholarshipService);

    jest.clearAllMocks();
  });

  describe('getStudentMatches', () => {
    it('calls service.getStudentMatches with parsed includeDismissed flag', async () => {
      mockScholarshipService.getStudentMatches.mockResolvedValueOnce([]);
      const res = await controller.getStudentMatches({ id: 'student-1' }, 'true');
      expect(service.getStudentMatches).toHaveBeenCalledWith('student-1', true);
      expect(res).toEqual([]);
    });

    it('defaults includeDismissed to false when not provided or false', async () => {
      mockScholarshipService.getStudentMatches.mockResolvedValueOnce([]);
      await controller.getStudentMatches({ id: 'student-1' }, undefined);
      expect(service.getStudentMatches).toHaveBeenCalledWith('student-1', false);
    });
  });

  describe('refreshMatches', () => {
    it('triggers findMatchesForStudent and formats response', async () => {
      mockScholarshipService.findMatchesForStudent.mockResolvedValueOnce([
        { id: 'm1', title: 'Scholarship 1' },
      ]);

      const res = await controller.refreshMatches({ id: 'student-1' });
      expect(service.findMatchesForStudent).toHaveBeenCalledWith('student-1');
      expect(res.count).toBe(1);
      expect(res.newMatches).toHaveLength(1);
    });
  });

  describe('markAsRead', () => {
    it('marks match as read for user', async () => {
      mockScholarshipService.markAsRead.mockResolvedValueOnce({ id: 'm1', isRead: true });
      const res = await controller.markAsRead('m1', { id: 'student-1' });
      expect(service.markAsRead).toHaveBeenCalledWith('m1', 'student-1');
      expect(res.isRead).toBe(true);
    });
  });

  describe('dismiss', () => {
    it('dismisses match for user', async () => {
      mockScholarshipService.dismiss.mockResolvedValueOnce({ id: 'm1', isDismissed: true });
      const res = await controller.dismiss('m1', { id: 'student-1' });
      expect(service.dismiss).toHaveBeenCalledWith('m1', 'student-1');
      expect(res.isDismissed).toBe(true);
    });
  });
});
