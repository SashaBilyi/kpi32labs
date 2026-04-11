import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import { IAppointmentRepo } from '../../domain/repositories/IAppointmentRepo';
import { Appointment } from '../../domain/entities/Appointment';
import { Name } from '../../domain/value-objects/Name';
import { AppointmentDate } from '../../domain/value-objects/AppointmentDate';

export class SqliteAppointmentRepo implements IAppointmentRepo {
  private db!: Database;

  async init(filename: string = './clinic.sqlite'): Promise<void> {
    this.db = await open({ filename, driver: sqlite3.Database });
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS appointments (
        id TEXT PRIMARY KEY,
        patientName TEXT NOT NULL,
        doctorName TEXT NOT NULL,
        date TEXT NOT NULL,
        status TEXT NOT NULL
      )
    `);
  }

  async clearForTests(): Promise<void> {
    if (this.db) {
      await this.db.run(`DELETE FROM appointments`);
    }
  }

  private normalizeDate(dateInput: any): string {
    const raw = dateInput?.value || dateInput?._value || dateInput;
    return new Date(raw).toISOString();
  }

  private extractText(input: any): string {
    return input?.value || input?._value || input?.toString() || input;
  }

  async save(appointment: Appointment): Promise<void> {
    const d = appointment as any;
    await this.db.run(
      `INSERT INTO appointments (id, patientName, doctorName, date, status) VALUES (?, ?, ?, ?, ?)`,
      [
        appointment.id, 
        this.extractText(d.patientName), 
        this.extractText(d.doctorName), 
        this.normalizeDate(d.date),
        typeof appointment.getStatus === 'function' ? appointment.getStatus() : d.status
      ]
    );
  }

  async getById(id: string): Promise<Appointment | null> {
    const row = await this.db.get(`SELECT * FROM appointments WHERE id = ?`, [id]);
    return row ? this.mapToDomain(row) : null;
  }

  async getAll(): Promise<Appointment[]> {
    const rows = await this.db.all(`SELECT * FROM appointments`);
    return rows.map(row => this.mapToDomain(row));
  }

  async getAllRaw(): Promise<any[]> {
    return await this.db.all(`SELECT * FROM appointments`);
  }

  async getByIdRaw(id: string): Promise<any | null> {
    return await this.db.get(`SELECT * FROM appointments WHERE id = ?`, [id]);
  }

  async update(appointment: Appointment): Promise<void> {
    const d = appointment as any;
    const newStatus = typeof appointment.getStatus === 'function' ? appointment.getStatus() : (d.status?.value || d.status);
    await this.db.run(`UPDATE appointments SET status = ? WHERE id = ?`, [newStatus, appointment.id]);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.run(`DELETE FROM appointments WHERE id = ?`, [id]);
    return (result.changes ?? 0) > 0;
  }

  async isTimeTaken(...args: any[]): Promise<boolean> {
    let doctorName = args.length === 2 ? args[0] : args[0]?.doctorName;
    let dateObj = args.length === 2 ? args[1] : (args[0]?.date || args[0]);

    const docStr = this.extractText(doctorName);
    const dateStr = this.normalizeDate(dateObj);

    if (docStr) {
      const row = await this.db.get(`SELECT 1 FROM appointments WHERE doctorName = ? AND date = ?`, [docStr, dateStr]);
      return row !== undefined;
    } else {
      const row = await this.db.get(`SELECT 1 FROM appointments WHERE date = ?`, [dateStr]);
      return row !== undefined;
    }
  }

  private mapToDomain(row: any): Appointment {
    return new Appointment(
      row.id,
      Name.create(row.patientName, 'patientName'),
      Name.create(row.doctorName, 'doctorName'),
      AppointmentDate.create(row.date),
      row.status as any
    );
  }
}