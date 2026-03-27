
import request from 'supertest';
import app from '../app';

describe('Integration Tests: Appointment API', () => {
  
  describe('POST /appointments (Create & Validate)', () => {
    
    it('повинен успішно створити запис з валідними даними (201)', async () => {
      const res = await request(app)
        .post('/appointments')
        .send({
          patientName: 'Іван Франко',
          doctorName: 'Dr House',
          date: '2030-05-20T10:00:00Z'
        });
      
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.status).toBe('NEW');
    });

    it('повинен повернути 400, якщо ім`я пацієнта порожнє', async () => {
      const res = await request(app)
        .post('/appointments')
        .send({
          patientName: '', 
          doctorName: 'Dr House',
          date: '2030-05-20T11:00:00Z'
        });
      
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("не може бути порожнім");
    });

    it('повинен повернути 400, якщо ім`я містить цифри', async () => {
      const res = await request(app)
        .post('/appointments')
        .send({
          patientName: 'Sasha 123',
          doctorName: 'Dr House',
          date: '2030-05-20T12:00:00Z'
        });
      
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("містить недопустимі символи");
    });

    it('повинен повернути 400 для минулої дати', async () => {
      const res = await request(app)
        .post('/appointments')
        .send({
          patientName: 'Леся Українка',
          doctorName: 'Dr House',
          date: '2020-01-01T10:00:00Z' 
        });
      
      expect(res.status).toBe(400);
      expect(res.body.error).toContain("на минулу дату");
    });
  });

  describe('PUT /appointments/:id (Update & Status)', () => {
    
    it('повинен успішно оновити статус на CONFIRMED', async () => {
      const createRes = await request(app).post('/appointments').send({
        patientName: 'Григорій Сковорода',
        doctorName: 'Dr House',
        date: '2030-08-24T10:00:00Z'
      });
      const id = createRes.body.id;

      const updateRes = await request(app)
        .put(`/appointments/${id}`)
        .send({ status: 'CONFIRMED' });
      
      expect(updateRes.status).toBe(200);

      const getRes = await request(app).get(`/appointments/${id}`);
      expect(getRes.body.status).toBe('CONFIRMED');
    });

    it('повинен повернути 400 для недопустимого статусу', async () => {
      const createRes = await request(app).post('/appointments').send({
        patientName: 'Тарас Шевченко',
        doctorName: 'Dr House',
        date: '2030-09-01T10:00:00Z'
      });
      const id = createRes.body.id;

      const updateRes = await request(app)
        .put(`/appointments/${id}`)
        .send({ status: 'FAKE_STATUS' });
      
      expect(updateRes.status).toBe(400);
      expect(updateRes.body.error).toContain("Недопустимий статус");
    });
  });

});