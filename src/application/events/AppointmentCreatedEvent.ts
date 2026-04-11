export class AppointmentCreatedEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly appointmentId: string,
    public readonly patientName: string,
    public readonly doctorName: string,
    public readonly date: string
  ) {
    this.occurredOn = new Date();
    Object.freeze(this);
  }
}