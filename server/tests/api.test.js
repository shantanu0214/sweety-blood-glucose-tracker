const fs = require('fs');
const path = require('path');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const pool = require('../src/config/db');
const dates = require('../src/utils/dates');

const SLOTS = ['MORNING_FASTING', 'AFTER_BREAKFAST', 'AFTER_LUNCH', 'AFTER_DINNER'];
const TODAY = dates.today('Asia/Kolkata');
const account = (email) => ({ name: 'Test', email, password: 'password123' });
let a;
let b;

const signIn = async (email) => {
  await request(app).post('/api/auth/register').send(account(email)).expect(201);
  const res = await request(app).post('/api/auth/login').send(account(email)).expect(200);
  return { Authorization: `Bearer ${res.body.token}` };
};
const add = (who, over = {}) => request(app).post('/api/readings').set(who)
  .send({ date: TODAY, slot: SLOTS[0], value: 100, ...over });
const get = (who, url) => request(app).get(url).set(who);

beforeAll(() => pool.query(fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8')));
beforeEach(async () => {
  await pool.query('TRUNCATE users, glucose_readings RESTART IDENTITY CASCADE');
  a = await signIn('a@test.com');
  b = await signIn('b@test.com');
});
afterEach(() => jest.restoreAllMocks());
afterAll(() => pool.end());

describe('authentication', () => {
  test('stores a bcrypt hash and never returns it', async () => {
    const res = await request(app).post('/api/auth/register').send(account('c@test.com'));
    expect(JSON.stringify(res.body)).not.toMatch(/password|\$2b\$/);
    const { rows } = await pool.query("SELECT password_hash FROM users WHERE email = 'c@test.com'");
    expect(rows[0].password_hash).toMatch(/^\$2b\$/);
  });

  test('rejects duplicate email, weak password and bad credentials', async () => {
    await request(app).post('/api/auth/register').send(account('A@Test.com')).expect(409);
    await request(app).post('/api/auth/register').send({ ...account('d@test.com'), password: 'short' }).expect(400);
    await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'wrongpass' }).expect(401);
    await request(app).post('/api/auth/login').send(account('nobody@test.com')).expect(401);
  });

  test('rejects a name containing a null character', async () => {
    await request(app).post('/api/auth/register')
      .send({ ...account('n@test.com'), name: 'a\u0000b' }).expect(400);
  });

  test('rejects missing, forged and expired tokens', async () => {
    const forged = jwt.sign({}, 'x'.repeat(40), { subject: '1' });
    const expired = jwt.sign({ exp: 1000 }, process.env.JWT_SECRET, { subject: '1' });
    await request(app).get('/api/readings').expect(401);
    for (const token of [forged, expired]) {
      await get({ Authorization: `Bearer ${token}` }, '/api/readings').expect(401);
    }
    await get(a, '/api/auth/me').expect(200);
  });
});

describe('readings', () => {
  test('create, view, edit and delete', async () => {
    const { body } = await add(a).expect(201);
    const url = `/api/readings/${body.reading.id}`;
    await get(a, url).expect(200);
    const res = await request(app).put(url).set(a)
      .send({ date: TODAY, slot: SLOTS[0], value: 130 }).expect(200);
    expect(res.body.reading.value).toBe(130);
    await request(app).delete(url).set(a).expect(204);
    await get(a, url).expect(404);
  });

  test('allows four per day, one per slot', async () => {
    for (const slot of SLOTS) await add(a, { slot }).expect(201);
    for (const slot of SLOTS) await add(a, { slot }).expect(409);
    await add(a, { slot: 'BEDTIME' }).expect(400);
    await add(b).expect(201);
  });

  test('two simultaneous requests create one reading', async () => {
    const results = await Promise.all([add(a), add(a)]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  test('editing into an occupied slot is refused', async () => {
    await add(a).expect(201);
    const { body } = await add(a, { slot: SLOTS[1] });
    await request(app).put(`/api/readings/${body.reading.id}`).set(a)
      .send({ date: TODAY, slot: SLOTS[0], value: 100 }).expect(409);
  });

  test.each([39, 601, 120.5, '120', null])('rejects value %p', async (value) => {
    await add(a, { value }).expect(400);
  });

  test.each([40, 600])('accepts boundary value %p', async (value) => {
    await add(a, { value }).expect(201);
  });

  test.each(['2999-01-01', '2026-02-30', '28-12-2026', ''])('rejects date %p', async (date) => {
    await add(a, { date }).expect(400);
  });

  test('rejects tomorrow', async () => {
    const tomorrow = new Date(Date.parse(TODAY) + 86400000).toISOString().slice(0, 10);
    await add(a, { date: tomorrow }).expect(400);
  });

  test('keeps each user’s data private', async () => {
    const { body } = await add(a);
    const url = `/api/readings/${body.reading.id}`;
    await get(b, url).expect(404);
    await request(app).put(url).set(b).send({ date: TODAY, slot: SLOTS[0], value: 200 }).expect(404);
    await request(app).delete(url).set(b).expect(404);
    expect((await get(b, '/api/readings')).body.readings).toEqual([]);
    for (const report of ['daily', 'month-to-date']) {
      expect((await get(b, `/api/reports/${report}`)).body.summary.count).toBe(0);
    }
    expect((await get(a, url)).body.reading.value).toBe(100);
  });
});

describe('reports', () => {
  const seed = async (rows) => {
    for (const [date, value, slot = SLOTS[0]] of rows) await add(a, { date, value, slot }).expect(201);
  };

  test('daily: summary, rounding and slot order', async () => {
    await seed([['2024-03-10', 41, SLOTS[3]], ['2024-03-10', 40, SLOTS[2]],
      ['2024-03-10', 40, SLOTS[1]], ['2024-03-10', 40, SLOTS[0]]]);
    const { body } = await get(a, '/api/reports/daily?date=2024-03-10').expect(200);
    expect(body.summary).toEqual({ highest: 41, lowest: 40, average: 40.3, count: 4 });
    expect(body.readings.map((r) => r.slot)).toEqual(SLOTS);
  });

  test('month to date and previous month use exact boundaries (leap year)', async () => {
    await seed([['2024-01-31', 500], ['2024-02-01', 100], ['2024-02-29', 201],
      ['2024-03-01', 110], ['2024-03-15', 121], ['2024-03-16', 599]]);
    jest.spyOn(dates, 'today').mockReturnValue('2024-03-15');
    const month = (await get(a, '/api/reports/month-to-date')).body;
    expect(month).toEqual({ from: '2024-03-01', to: '2024-03-15',
      summary: { highest: 121, lowest: 110, average: 115.5, count: 2 } });
    const previous = (await get(a, '/api/reports/previous-month')).body;
    expect(previous).toEqual({ from: '2024-02-01', to: '2024-02-29',
      summary: { highest: 201, lowest: 100, average: 150.5, count: 2 } });
  });

  test('empty reports', async () => {
    const empty = { highest: null, lowest: null, average: null, count: 0 };
    for (const report of ['daily', 'month-to-date', 'previous-month']) {
      expect((await get(a, `/api/reports/${report}`).expect(200)).body.summary).toEqual(empty);
    }
  });

  test('date helpers cross year and timezone boundaries', () => {
    expect(dates.previousMonth('2027-01-01')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(dates.today('Asia/Kolkata', new Date('2026-12-31T19:00:00Z'))).toBe('2027-01-01');
  });
});
