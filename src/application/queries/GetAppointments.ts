import { IAppointmentReadRepo, AppointmentReadModel } from '../interfaces/IAppointmentReadRepo';

export class GetAppointmentsQuery {} 

export class GetAppointmentsHandler {
  constructor(private readRepo: IAppointmentReadRepo) {}

  async execute(query: GetAppointmentsQuery): Promise<AppointmentReadModel[]> {
    return this.readRepo.getAllRaw(); 
  }
}