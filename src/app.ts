import express from 'express';
import { SqliteAppointmentRepo } from './infrastructure/repositories/SqliteAppointmentRepo';
import { AppointmentFactory } from './domain/factories/AppointmentFactory';
import { AppointmentController } from './presentation/AppointmentController';
import { ConsoleNotificationService } from './infrastructure/services/ConsoleNotificationService';
import { EventBus } from './infrastructure/events/EventBus';
import { NotificationSubscriber } from './infrastructure/events/NotificationSubscriber';

import { CreateAppointmentSyncHandler, CreateAppointmentAsyncHandler } from './application/commands/CreateAppointment';
import { ChangeAppointmentStatusHandler } from './application/commands/ChangeAppointmentStatus';
import { DeleteAppointmentHandler } from './application/commands/DeleteAppointment';
import { GetAppointmentsHandler } from './application/queries/GetAppointments';
import { GetAppointmentByIdHandler } from './application/queries/GetAppointmentById';

const app = express();
app.use(express.json());

async function bootstrap() {
  try {
    const repo = new SqliteAppointmentRepo();
    await repo.init(); 

    const factory = new AppointmentFactory(repo as any);
    const bus = new EventBus();
    const noteService = new ConsoleNotificationService();
    new NotificationSubscriber(bus, noteService).setupSubscriptions();

    const controller = new AppointmentController(
      new CreateAppointmentSyncHandler(factory, repo as any, noteService),
      new CreateAppointmentAsyncHandler(factory, repo as any, bus),
      new ChangeAppointmentStatusHandler(repo as any),
      new DeleteAppointmentHandler(repo as any),
      new GetAppointmentsHandler(repo as any),
      new GetAppointmentByIdHandler(repo as any)
    );

    app.post('/appointments/sync', controller.createSyncAction);
    app.post('/appointments/async', controller.createAsyncAction);
    app.put('/appointments/:id/status', controller.changeStatusAction);
    app.delete('/appointments/:id', controller.deleteAction);
    app.get('/appointments', controller.getAllAction);
    app.get('/appointments/:id', controller.getByIdAction);

    const PORT = 3000;
    app.listen(PORT, () => {
      console.log(`Сервер  запущено на http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Помилка під час запуску сервера:", error);
  }
}

if (require.main === module) {
  bootstrap();
}

export default app;