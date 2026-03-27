import { Appointment } from '../../domain/entities/Appointment';
import { AppointmentDate } from '../../domain/value-objects/AppointmentDate';
import { Name } from '../../domain/value-objects/Name';
import { AppointmentEntity } from '../persistence/AppointmentEntity';

export class AppointmentMapper {
  static toDomain(raw: AppointmentEntity): Appointment {
    return new Appointment(
      raw.db_id, 
      Name.create(raw.patient_name, 'patientName'), 
      Name.create(raw.doctor_name, 'doctorName'),
      AppointmentDate.create(raw.booked_time.toISOString()), 
      raw.current_state as any
    );
  }

  static toPersistence(domain: Appointment): AppointmentEntity {
    return {
      db_id: domain.id, 
      patient_name: domain.patientName.value, 
      doctor_name: domain.doctorName.value,
      booked_time: domain.getDate(), 
      current_state: domain.getStatus()
    };
  }
}