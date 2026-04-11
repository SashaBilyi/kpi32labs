import { IAppointmentRepo } from '../../domain/repositories/IAppointmentRepo';

export class DeleteAppointmentCommand {
  constructor(public readonly id: string) {}
}

export class DeleteAppointmentHandler {
  constructor(private repo: IAppointmentRepo) {}

  async execute(command: DeleteAppointmentCommand): Promise<boolean> {
    return this.repo.delete(command.id);
  }
}