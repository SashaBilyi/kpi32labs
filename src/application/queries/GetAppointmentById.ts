import { IAppointmentReadRepo, AppointmentReadModel } from '../interfaces/IAppointmentReadRepo';

export class GetAppointmentByIdQuery {
  constructor(public readonly id: string) {}
}

export class GetAppointmentByIdHandler {
  constructor(private readRepo: IAppointmentReadRepo) {}

  async execute(query: GetAppointmentByIdQuery): Promise<AppointmentReadModel | null> {
    return this.readRepo.getByIdRaw(query.id);
  }
}