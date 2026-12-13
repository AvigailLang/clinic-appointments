const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');
const Queue = require('../models/Queue');

// A separate database, so the tests never touch the real appointments
const TEST_DB = 'mongodb://127.0.0.1:27017/queues_automated_tests';
const URL = '/api/queues';

const futureDate = (hours = 24) => {
  const date = new Date(Date.now() + hours * 60 * 60 * 1000);
  date.setSeconds(0, 0);
  return date;
};

const validQueue = (overrides = {}) => ({
  type: 'Family',
  queueDate: futureDate().toISOString(),
  price: 100,
  isAvailable: true,
  ...overrides,
});

beforeAll(async () => {
  await mongoose.connect(TEST_DB);
  await Queue.init();
});

beforeEach(async () => {
  await Queue.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('creating an appointment', () => {
  test('saves a valid appointment and returns it in the list', async () => {
    const created = await request(app).post(URL).send(validQueue());
    expect(created.status).toBe(201);

    const list = await request(app).get(URL);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0]._id).toBe(created.body._id);
  });

  test('rejects a price below 20', async () => {
    const res = await request(app).post(URL).send(validQueue({ price: 19 }));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/at least 20/);
    expect(await Queue.countDocuments()).toBe(0);
  });

  test('accepts a price of exactly 20', async () => {
    const res = await request(app).post(URL).send(validQueue({ price: 20 }));
    expect(res.status).toBe(201);
  });

  test('rejects a date in the past', async () => {
    const queueDate = futureDate(-24).toISOString();
    const res = await request(app).post(URL).send(validQueue({ queueDate }));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/future/);
  });

  test('rejects an unknown doctor type', async () => {
    const res = await request(app).post(URL).send(validQueue({ type: 'Other' }));
    expect(res.status).toBe(400);
  });
});

describe('preventing duplicates', () => {
  test('rejects the same doctor type in the same minute', async () => {
    const date = futureDate();
    await request(app).post(URL).send(validQueue({ queueDate: date }));

    const sameMinute = new Date(date.getTime() + 30 * 1000);
    const res = await request(app).post(URL).send(validQueue({ queueDate: sameMinute }));
    expect(res.status).toBe(409);
    expect(await Queue.countDocuments()).toBe(1);
  });

  test('detects older records that were saved with seconds', async () => {
    const date = futureDate();
    await Queue.collection.insertOne({
      ...validQueue(),
      queueDate: new Date(date.getTime() + 18629),
    });

    const res = await request(app).post(URL).send(validQueue({ queueDate: date }));
    expect(res.status).toBe(409);
  });

  test('saves only one of several simultaneous requests', async () => {
    const body = validQueue();
    const responses = await Promise.all(
      Array.from({ length: 5 }, () => request(app).post(URL).send(body))
    );
    const statuses = responses.map((r) => r.status).sort();
    expect(statuses).toEqual([201, 409, 409, 409, 409]);
  });

  test('allows another doctor type, or another time', async () => {
    const date = futureDate();
    await request(app).post(URL).send(validQueue({ queueDate: date }));

    const otherType = await request(app)
      .post(URL)
      .send(validQueue({ queueDate: date, type: 'Children' }));
    const otherTime = await request(app)
      .post(URL)
      .send(validQueue({ queueDate: futureDate(25) }));
    expect(otherType.status).toBe(201);
    expect(otherTime.status).toBe(201);
  });
});

describe('updating and deleting', () => {
  test('toggles availability', async () => {
    const { body } = await request(app).post(URL).send(validQueue());
    const res = await request(app).put(`${URL}/${body._id}`);
    expect(res.status).toBe(200);
    expect(res.body.isAvailable).toBe(false);
  });

  test('deletes an appointment', async () => {
    const { body } = await request(app).post(URL).send(validQueue());
    const res = await request(app).delete(`${URL}/${body._id}`);
    expect(res.status).toBe(200);
    expect(await Queue.countDocuments()).toBe(0);
  });

  test.each(['put', 'delete'])('%s returns a message when not found', async (method) => {
    const id = new mongoose.Types.ObjectId();
    const res = await request(app)[method](`${URL}/${id}`);
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Appointment not found');
  });

  test.each(['put', 'delete'])('%s returns a message on a server error', async (method) => {
    const res = await request(app)[method](`${URL}/not-an-id`);
    expect(res.status).toBe(500);
    expect(res.body.message).toBeTruthy();
  });
});
