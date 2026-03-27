import { Appointment } from '../entities/Appointment';
import { AppointmentDate } from '../value-objects/AppointmentDate';
import { Name } from '../value-objects/Name';
import { IAppointmentRepo } from '../repositories/IAppointmentRepo';
import { DomainError } from '../errors/DomainError';

export class AppointmentFactory {
  constructor(private repo: IAppointmentRepo) {} 

  async create(data: { patientName: string, doctorName: string, date: string }): Promise<Appointment> {
    const pName = Name.create(data.patientName, 'patientName');
    const dName = Name.create(data.doctorName, 'doctorName');
    const voDate = AppointmentDate.create(data.date);
    
    const taken = await this.repo.isTimeTaken(voDate.valueAsDate);
    if (taken) throw new DomainError("Цей часовий слот вже зайнятий.");

    return new Appointment(
      Math.random().toString(36).substring(2, 9),
      pName,
      dName,
      voDate
    );
  }
}