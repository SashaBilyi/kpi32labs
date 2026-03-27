import { IAppointmentRepo } from '../../domain/repositories/IAppointmentRepo';
import { Appointment } from '../../domain/entities/Appointment';
import { AppointmentMapper } from '../mappers/AppointmentMapper';
import { AppointmentEntity } from '../persistence/AppointmentEntity';

export class InMemoryRepo implements IAppointmentRepo {
  private items: AppointmentEntity[] = [];

  async save(appointment: Appointment): Promise<void> {
    this.items.push(AppointmentMapper.toPersistence(appointment));
  }

  async getAll(): Promise<Appointment[]> {
    return this.items.map(AppointmentMapper.toDomain);
  }

  async getById(id: string): Promise<Appointment | null> {
    const raw = this.items.find(i => i.db_id === id);
    return raw ? AppointmentMapper.toDomain(raw) : null;
  }

  async update(appointment: Appointment): Promise<void> {
    const index = this.items.findIndex(i => i.db_id === appointment.id);
    if (index !== -1) {
      this.items[index] = AppointmentMapper.toPersistence(appointment);
    }
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.items.length;
    this.items = this.items.filter(i => i.db_id !== id);
    return this.items.length < initialLength;
  }

  async isTimeTaken(date: Date): Promise<boolean> {
    return this.items.some(i => i.booked_time.getTime() === date.getTime());
  }
}