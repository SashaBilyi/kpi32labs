export interface AppointmentEntity {
  db_id: string;
  patient_name: string;
  doctor_name: string;
  booked_time: Date;
  current_state: string;
}