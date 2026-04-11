import { EventBus } from './EventBus';
import { INotificationService } from '../../application/interfaces/INotificationService';
import { AppointmentCreatedEvent } from '../../application/events/AppointmentCreatedEvent';

export class NotificationSubscriber {
  constructor(
    private eventBus: EventBus, 
    private notificationService: INotificationService
  ) {}

  setupSubscriptions(): void {
    this.eventBus.subscribe('AppointmentCreatedEvent', async (event: AppointmentCreatedEvent) => {
      const message = `[АСИНХРОННО] Ваш запис до ${event.doctorName} на ${event.date} підтверджено!`;
      await this.notificationService.notifyPatient(event.patientName, message);
    });
  }
}