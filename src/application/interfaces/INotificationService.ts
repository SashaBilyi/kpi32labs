export interface INotificationService {
  notifyPatient(patientName: string, message: string): Promise<void>;
}