import { IAppointmentRepo } from '../../domain/repositories/IAppointmentRepo';
import { DomainError } from '../../domain/errors/DomainError';

export class ChangeAppointmentStatusCommand {
  constructor(public readonly id: string, public readonly newStatus: string) {}
}

export class ChangeAppointmentStatusHandler {
  constructor(private repo: IAppointmentRepo) {}

  async execute(command: ChangeAppointmentStatusCommand): Promise<void> {
    const appointment = await this.repo.getById(command.id);
    if (!appointment) throw new DomainError("Запис не знайдено");

    appointment.changeStatus(command.newStatus); 
    await this.repo.update(appointment);
  }
}