import { Request, Response } from 'express';
import { CreateAppointmentCommand, CreateAppointmentSyncHandler, CreateAppointmentAsyncHandler } from '../application/commands/CreateAppointment';
import { ChangeAppointmentStatusCommand, ChangeAppointmentStatusHandler } from '../application/commands/ChangeAppointmentStatus';
import { DeleteAppointmentCommand, DeleteAppointmentHandler } from '../application/commands/DeleteAppointment';
import { GetAppointmentsQuery, GetAppointmentsHandler } from '../application/queries/GetAppointments';
import { GetAppointmentByIdQuery, GetAppointmentByIdHandler } from '../application/queries/GetAppointmentById';

export class AppointmentController {
  constructor(
    private createSync: CreateAppointmentSyncHandler,
    private createAsync: CreateAppointmentAsyncHandler,
    private changeStatus: ChangeAppointmentStatusHandler,
    private deleteH: DeleteAppointmentHandler,
    private getAllH: GetAppointmentsHandler,
    private getByIdH: GetAppointmentByIdHandler
  ) {}

  createSyncAction = async (req: Request, res: Response): Promise<void> => {
    try {
      const cmd = new CreateAppointmentCommand(req.body.patientName, req.body.doctorName, req.body.date);
      const id = await this.createSync.execute(cmd);
      res.status(201).json({ id, mode: 'sync' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  createAsyncAction = async (req: Request, res: Response): Promise<void> => {
    try {
      const cmd = new CreateAppointmentCommand(req.body.patientName, req.body.doctorName, req.body.date);
      const id = await this.createAsync.execute(cmd);
      res.status(201).json({ id, mode: 'async' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  changeStatusAction = async (req: Request, res: Response): Promise<void> => {
    try {
      const cmd = new ChangeAppointmentStatusCommand(req.params.id, req.body.status);
      await this.changeStatus.execute(cmd);
      res.status(200).json({ message: "Оновлено" });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  deleteAction = async (req: Request, res: Response): Promise<void> => {
    try {
      const cmd = new DeleteAppointmentCommand(req.params.id);
      await this.deleteH.execute(cmd);
      res.status(200).json({ message: "Видалено" });
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  };

  getAllAction = async (req: Request, res: Response): Promise<void> => {
    try {
      const query = new GetAppointmentsQuery();
      const result = await this.getAllH.execute(query);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ error: "Внутрішня помилка сервера" });
    }
  };

  getByIdAction = async (req: Request, res: Response): Promise<void> => {
    try {
      const query = new GetAppointmentByIdQuery(req.params.id);
      const result = await this.getByIdH.execute(query);
      if (result) {
        res.status(200).json(result);
      } else {
        res.status(404).json({ error: "Запис не знайдено" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };
}