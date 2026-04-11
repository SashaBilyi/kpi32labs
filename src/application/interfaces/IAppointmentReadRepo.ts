export interface AppointmentReadModel {
  id: string;
  patientName: string;
  doctorName: string;
  date: string;
  status: string;
}

export interface IAppointmentReadRepo {
  getAllRaw(): Promise<AppointmentReadModel[]>;
  getByIdRaw(id: string): Promise<AppointmentReadModel | null>;
}