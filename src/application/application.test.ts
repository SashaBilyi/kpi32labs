
import { AppointmentService } from './AppointmentService';
import { AppointmentFactory } from '../domain/factories/AppointmentFactory';
import { IAppointmentRepo } from '../domain/repositories/IAppointmentRepo';
import { Appointment } from '../domain/entities/Appointment';
import { AppointmentDate } from '../domain/value-objects/AppointmentDate';
import { Name } from '../domain/value-objects/Name';

describe('Application Layer Tests (Use Cases)', () => {
  let mockRepo: jest.Mocked<IAppointmentRepo>;
  let factory: AppointmentFactory;
  let service: AppointmentService;

  beforeEach(() => {
    mockRepo = {
      save: jest.fn(),
      getAll: jest.fn(),
      getById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      isTimeTaken: jest.fn().mockResolvedValue(false)
    };
    
    factory = new AppointmentFactory(mockRepo);
    service = new AppointmentService(factory, mockRepo);
  });

  describe('Use Case: Створення запису (Create)', () => {
    it('повинен оркеструвати створення через фабрику та збереження в репозиторій', async () => {
      const dto = { patientName: 'Іван', doctorName: 'Петро', date: '2030-01-01T10:00:00Z' };
      
      const result = await service.create(dto);
      
      expect(result).toBeInstanceOf(Appointment);
      expect(result.patientName.value).toBe('Іван');
      expect(mockRepo.isTimeTaken).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).toHaveBeenCalledWith(result);
    });
  });

  describe('Use Case: Отримання списку (GetAll)', () => {
    it('повинен викликати метод getAll репозиторію', async () => {
      const mockList = [
        new Appointment(
          '1', 
          Name.create('Іван', 'patientName'), 
          Name.create('Петро', 'doctorName'), 
          AppointmentDate.create('2030-01-01T10:00:00Z')
        )
      ];
      mockRepo.getAll.mockResolvedValue(mockList);

      const result = await service.getAll();
      
      expect(mockRepo.getAll).toHaveBeenCalledTimes(1);
      expect(result).toBe(mockList);
    });
  });
});