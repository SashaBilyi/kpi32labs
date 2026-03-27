import { DomainError } from '../errors/DomainError';

export class AppointmentDate {
  private constructor(private readonly value: Date) {}

  static create(dateStr: string): AppointmentDate {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) throw new DomainError("Некоректний формат дати.");
    if (date < new Date()) throw new DomainError("Запис не може бути створений на минулу дату.");
    return new AppointmentDate(date);
  }

  get valueAsDate(): Date { return this.value; }
}