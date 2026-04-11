import { CreateAppointmentSyncHandler, CreateAppointmentAsyncHandler, CreateAppointmentCommand } from './commands/CreateAppointment';
import { ChangeAppointmentStatusHandler, ChangeAppointmentStatusCommand } from './commands/ChangeAppointmentStatus';
import { AppointmentFactory } from '../domain/factories/AppointmentFactory';
import { IAppointmentRepo } from '../domain/repositories/IAppointmentRepo';
import { INotificationService } from './interfaces/INotificationService';
import { EventBus } from '../infrastructure/events/EventBus';
import { Appointment } from '../domain/entities/Appointment';
import { Name } from '../domain/value-objects/Name';
import { AppointmentDate } from '../domain/value-objects/AppointmentDate';

describe('Application Layer Tests (Command Handlers Lab 4)', () => {
  let mockRepo: jest.Mocked<IAppointmentRepo>;
  let mockNotificationService: jest.Mocked<INotificationService>;
  let mockEventBus: jest.Mocked<EventBus>;
  let factory: AppointmentFactory;

  beforeEach(() => {
    mockRepo = {
      save: jest.fn(),
      getAll: jest.fn(),
      getById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      isTimeTaken: jest.fn().mockResolvedValue(false)
    };

    mockNotificationService = {
      notifyPatient: jest.fn().mockResolvedValue(undefined)
    };
    
    mockEventBus = {
      subscribe: jest.fn(),
      publish: jest.fn()
    } as unknown as jest.Mocked<EventBus>;

    factory = new AppointmentFactory(mockRepo);
  });

  describe('CreateAppointmentSyncHandler', () => {
    it('повинен успішно створити запис і викликати notifyPatient синхронно', async () => {
      const handler = new CreateAppointmentSyncHandler(factory, mockRepo, mockNotificationService);
      const command = new CreateAppointmentCommand('Іван', 'Петро', '2030-01-01T10:00:00Z');
      
      const id = await handler.execute(command);
      
      expect(typeof id).toBe('string');
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
      // Перевіряємо, що синхронний хендлер напряму смикає сервіс
      expect(mockNotificationService.notifyPatient).toHaveBeenCalledTimes(1);
    });
  });

  describe('CreateAppointmentAsyncHandler', () => {
    it('повинен успішно створити запис і опублікувати подію в EventBus', async () => {
      const handler = new CreateAppointmentAsyncHandler(factory, mockRepo, mockEventBus);
      const command = new CreateAppointmentCommand('Іван', 'Петро', '2030-01-01T10:00:00Z');
      
      const id = await handler.execute(command);
      
      expect(typeof id).toBe('string');
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
      // Перевіряємо, що асинхронний хендлер нічого не знає про SMS, а лише кидає подію
      expect(mockEventBus.publish).toHaveBeenCalledTimes(1);
      expect(mockEventBus.publish).toHaveBeenCalledWith('AppointmentCreatedEvent', expect.any(Object));
    });
  });

  describe('ChangeAppointmentStatusHandler', () => {
    it('повинен змінити статус і викликати update у репозиторії', async () => {
      const fakeAppointment = new Appointment(
        '123', 
        Name.create('Леся', 'patientName'), 
        Name.create('Лікар', 'doctorName'), 
        AppointmentDate.create('2030-05-05T10:00:00Z')
      );
      mockRepo.getById.mockResolvedValue(fakeAppointment);

      const handler = new ChangeAppointmentStatusHandler(mockRepo);
      const command = new ChangeAppointmentStatusCommand('123', 'CONFIRMED');
      
      await handler.execute(command);
      
      expect(fakeAppointment.getStatus()).toBe('CONFIRMED');
      expect(mockRepo.update).toHaveBeenCalledTimes(1);
    });
  });
});