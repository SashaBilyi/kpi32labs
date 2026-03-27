import { AppointmentFactory } from '../domain/factories/AppointmentFactory';
import { IAppointmentRepo } from '../domain/repositories/IAppointmentRepo';
import { Appointment } from '../domain/entities/Appointment';
import { AppointmentDate } from '../domain/value-objects/AppointmentDate';
import { Name } from '../domain/value-objects/Name';
import { DomainError } from '../domain/errors/DomainError';

export class AppointmentService {
  constructor(private factory: AppointmentFactory, private repo: IAppointmentRepo) {}

  async create(dto: { patientName: string, doctorName: string, date: string }): Promise<Appointment> {
    const appointment = await this.factory.create(dto);
    await this.repo.save(appointment);
    return appointment;
  }

  async getAll(): Promise<Appointment[]> {
    return this.repo.getAll();
  }

  async getById(id: string): Promise<Appointment | null> {
    return this.repo.getById(id);
  }

  async update(id: string, dto: { patientName?: string, doctorName?: string, date?: string, status?: string }): Promise<Appointment | null> {
    const appointment = await this.repo.getById(id);
    if (!appointment) return null;

    if (dto.patientName || dto.doctorName) {
      const pName = dto.patientName ? Name.create(dto.patientName, 'patientName') : appointment.patientName;
      const dName = dto.doctorName ? Name.create(dto.doctorName, 'doctorName') : appointment.doctorName;
      appointment.updateDetails(pName, dName);
    }

    if (dto.date) {
      const newDate = AppointmentDate.create(dto.date);
      const taken = await this.repo.isTimeTaken(newDate.valueAsDate);
      if (taken && newDate.valueAsDate.getTime() !== appointment.getDate().getTime()) {
        throw new DomainError("Цей часовий слот вже зайнятий.");
      }
      appointment.reschedule(newDate);
    }

    if (dto.status) {
      appointment.changeStatus(dto.status);
    }

    await this.repo.update(appointment);
    return appointment;
  }

  async delete(id: string): Promise<boolean> {
    return this.repo.delete(id);
  }
}