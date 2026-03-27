import { Request, Response } from 'express';
import { AppointmentService } from '../application/AppointmentService';

export class AppointmentController {
  constructor(private service: AppointmentService) {}

  private handleError(res: Response, e: any) {
    if (e.name === 'DomainError') res.status(400).json({ error: e.message });
    else res.status(500).json({ error: "Internal Server Error" });
  }

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.service.create(req.body);
      res.status(201).json({ id: result.id, status: result.getStatus() });
    } catch (e) { this.handleError(res, e); }
  }

  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const list = await this.service.getAll();
      res.status(200).json(list.map(a => ({ 
        id: a.id, 
        patient: a.patientName.value, 
        doctor: a.doctorName.value,
        date: a.getDate(),
        status: a.getStatus()
      })));
    } catch (e) { this.handleError(res, e); }
  }

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.service.getById(req.params.id);
      if (!result) { res.status(404).json({ error: "Not Found" }); return; }
      res.status(200).json({ 
        id: result.id, 
        patient: result.patientName.value, 
        doctor: result.doctorName.value,
        date: result.getDate(),
        status: result.getStatus()
      });
    } catch (e) { this.handleError(res, e); }
  }

  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.service.update(req.params.id, req.body);
      if (!result) { res.status(404).json({ error: "Not Found" }); return; }
      res.status(200).json({ id: result.id, message: "Updated successfully" });
    } catch (e) { this.handleError(res, e); }
  }

  delete = async (req: Request, res: Response): Promise<void> => {
    try {
      const success = await this.service.delete(req.params.id);
      if (!success) { res.status(404).json({ error: "Not Found" }); return; }
      res.status(200).json({ message: "Deleted successfully" });
    } catch (e) { this.handleError(res, e); }
  }
}