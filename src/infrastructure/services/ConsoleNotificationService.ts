import { INotificationService } from '../../application/interfaces/INotificationService';

export class ConsoleNotificationService implements INotificationService {
  async notifyPatient(patientName: string, message: string): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        console.log(`\n [НОТИФІКАЦІЯ] Відправлено SMS пацієнту ${patientName}: "${message}"`);
        resolve();
      }, 1000);
    });
  }
}