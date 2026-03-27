import express from 'express';
import { InMemoryRepo } from './infrastructure/repositories/InMemoryRepo';
import { AppointmentFactory } from './domain/factories/AppointmentFactory';
import { AppointmentService } from './application/AppointmentService';
import { AppointmentController } from './presentation/AppointmentController';

const app = express();
app.use(express.json());

const repo = new InMemoryRepo();
const factory = new AppointmentFactory(repo);
const service = new AppointmentService(factory, repo);
const controller = new AppointmentController(service);

app.post('/appointments', controller.create);
app.get('/appointments', controller.getAll);
app.get('/appointments/:id', controller.getById);
app.put('/appointments/:id', controller.update);
app.delete('/appointments/:id', controller.delete);


if (require.main === module) {
  const PORT = 3000;
  app.listen(PORT, () => {
    console.log(`Server is  running on http://localhost:${PORT}/appointments`);
  });
}

export default app;