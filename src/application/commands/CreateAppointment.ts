import { AppointmentFactory } from '../../domain/factories/AppointmentFactory';
import { IAppointmentRepo } from '../../domain/repositories/IAppointmentRepo';
import { INotificationService } from '../interfaces/INotificationService';
import { EventBus } from '../../infrastructure/events/EventBus';
import { AppointmentCreatedEvent } from '../events/AppointmentCreatedEvent';

export class CreateAppointmentCommand {
  constructor(
    public readonly patientName: string, 
    public readonly doctorName: string, 
    public readonly date: string
  ) {}
}

export class CreateAppointmentSyncHandler {
  constructor(
    private factory: AppointmentFactory, 
    private repo: IAppointmentRepo,
    private notificationService: INotificationService
  ) {}

  async execute(command: CreateAppointmentCommand): Promise<string> {
    const appointment = await this.factory.create(command);
    await this.repo.save(appointment);

    try {
      await this.notificationService.notifyPatient(
        command.patientName,
        `[СИНХРОННО] Ваш запис до ${command.doctorName} на ${command.date} підтверджено!`
      );
    } catch (error: any) {
      console.error(`\n [ПОМИЛКА НОТИФІКАЦІЇ]: ${error.message}`);
    }

    return appointment.id;
  }
}

export class CreateAppointmentAsyncHandler {
  constructor(
    private factory: AppointmentFactory, 
    private repo: IAppointmentRepo,
    private eventBus: EventBus
  ) {}

  async execute(command: CreateAppointmentCommand): Promise<string> {
    const appointment = await this.factory.create(command);
    await this.repo.save(appointment);

    const event = new AppointmentCreatedEvent(
      appointment.id,
      command.patientName,
      command.doctorName,
      command.date
    );
    
    this.eventBus.publish('AppointmentCreatedEvent', event);

    return appointment.id;
  }
}