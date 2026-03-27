import { Appointment } from '../entities/Appointment';

export interface IAppointmentRepo {
  save(appointment: Appointment): Promise<void>;
  getAll(): Promise<Appointment[]>;
  getById(id: string): Promise<Appointment | null>;
  update(appointment: Appointment): Promise<void>;
  delete(id: string): Promise<boolean>;
  isTimeTaken(date: Date): Promise<boolean>;
}