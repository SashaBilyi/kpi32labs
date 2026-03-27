import { AppointmentDate } from './value-objects/AppointmentDate';
import { Name } from './value-objects/Name';
import { Appointment } from './entities/Appointment';
import { AppointmentFactory } from './factories/AppointmentFactory';
import { IAppointmentRepo } from './repositories/IAppointmentRepo';

describe('Domain Layer Tests (CRUD & Validation)', () => {
  describe('Value Object: Name', () => {
    it('повинен викидати помилку на порожнє ім`я', () => {
      expect(() => Name.create('', 'patientName')).toThrow("не може бути порожнім");
    });
    it('повинен викидати помилку на недопустимі символи', () => {
      expect(() => Name.create('Sasha123', 'patientName')).toThrow("містить недопустимі символи");
    });
  });

  describe('Entity: Appointment', () => {
    it('повинен оновлювати деталі пацієнта та лікаря', () => {
      const date = AppointmentDate.create('2030-01-01T10:00:00Z');
      const appointment = new Appointment('123', Name.create('Old Name', 'p'), Name.create('Old Doctor', 'd'), date);
      
      appointment.updateDetails(Name.create('New Name', 'p'), Name.create('New Doctor', 'd'));
      expect(appointment.patientName.value).toBe('New Name');
      expect(appointment.doctorName.value).toBe('New Doctor');
    });
  });

  describe('Factory', () => {
    it('повинен створювати обєкт, якщо все добре', async () => {
      const mockRepo: IAppointmentRepo = {
        save: jest.fn(), getAll: jest.fn(), getById: jest.fn(), 
        update: jest.fn(), delete: jest.fn(),
        isTimeTaken: jest.fn().mockResolvedValue(false)
      };
      const factory = new AppointmentFactory(mockRepo);
      const app = await factory.create({ patientName: 'Sasha', doctorName: 'Doctor', date: '2030-01-01T10:00:00Z' });
      expect(app.patientName.value).toBe('Sasha');
    });
  });
});