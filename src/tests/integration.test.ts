import fs from 'fs';
import { SqliteAppointmentRepo } from '../infrastructure/repositories/SqliteAppointmentRepo';
import { AppointmentFactory } from '../domain/factories/AppointmentFactory';
import { CreateAppointmentCommand, CreateAppointmentSyncHandler } from '../application/commands/CreateAppointment';
import { GetAppointmentsQuery, GetAppointmentsHandler } from '../application/queries/GetAppointments';
import { ConsoleNotificationService } from '../infrastructure/services/ConsoleNotificationService';

describe('Integration Tests: SQLite System', () => {
  let repo: SqliteAppointmentRepo;
  let factory: AppointmentFactory;
  let createSyncHandler: CreateAppointmentSyncHandler;
  let getHandler: GetAppointmentsHandler;

  const DB_PATH = './test-clinic.sqlite';

  beforeAll(async () => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});

    if (fs.existsSync(DB_PATH)) {
      try {
        fs.unlinkSync(DB_PATH);
      } catch (e) {}
    }

    repo = new SqliteAppointmentRepo();
    await repo.init(DB_PATH); 

    factory = new AppointmentFactory(repo as any);
    const noteService = new ConsoleNotificationService();
    
    createSyncHandler = new CreateAppointmentSyncHandler(factory, repo as any, noteService);
    getHandler = new GetAppointmentsHandler(repo as any);
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it('повинен успішно створювати запис у реальній базі SQLite', async () => {
    const patientName = 'Олександр';
    const doctorName = 'Доктор Оксфорд';
    const date = '2028-10-10T10:00:00Z'; 

    const cmd = new CreateAppointmentCommand(patientName, doctorName, date);
    const id = await createSyncHandler.execute(cmd);

    expect(id).toBeDefined();

    const query = new GetAppointmentsQuery();
    const results = await getHandler.execute(query);
    
    const saved = results.find((a: any) => a.id === id);
    expect(saved).toBeDefined();
    
    expect(saved!.patientName).toBe(patientName);
    expect(saved!.doctorName).toBe(doctorName);
  });

  it('має спрацьовувати валідація на зайнятий час (isTimeTaken)', async () => {
    const doctor = 'Доктор Ватсон';
    const time = '2028-11-11T15:00:00Z';

    await createSyncHandler.execute(new CreateAppointmentCommand('Олег', doctor, time));

    const duplicateCmd = new CreateAppointmentCommand('Марія', doctor, time);
    
    await expect(createSyncHandler.execute(duplicateCmd)).rejects.toThrow();
  });
});