import { AppointmentDate } from '../value-objects/AppointmentDate';
import { Name } from '../value-objects/Name';
import { DomainError } from '../errors/DomainError';

export type AppointmentStatus = 'NEW' | 'CONFIRMED' | 'CANCELLED' | 'DONE';

export class Appointment {
  constructor(
    public readonly id: string,
    public patientName: Name,
    public doctorName: Name,
    private date: AppointmentDate,
    private status: AppointmentStatus = 'NEW'
  ) {}

  updateDetails(patientName: Name, doctorName: Name): void {
    this.patientName = patientName;
    this.doctorName = doctorName;
  }

  reschedule(newDate: AppointmentDate): void {
    this.date = newDate;
  }

  changeStatus(newStatus: string): void {
    const validStatuses: AppointmentStatus[] = ['NEW', 'CONFIRMED', 'CANCELLED', 'DONE'];
    if (!validStatuses.includes(newStatus as AppointmentStatus)) {
      throw new DomainError(`Недопустимий статус: ${newStatus}. Дозволені: ${validStatuses.join(', ')}`);
    }
    this.status = newStatus as AppointmentStatus;
  }
  
  getStatus(): AppointmentStatus { return this.status; }
  getDate(): Date { return this.date.valueAsDate; }
}