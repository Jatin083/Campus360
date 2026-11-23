process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const createApp = require('../src/app');
const { seed, DEMO_PASSWORD } = require('../src/seed');
const { checkSla } = require('../src/jobs/slaJob');
const ServiceRequest = require('../src/models/ServiceRequest');
const Facility = require('../src/models/Facility');
const Department = require('../src/models/Department');
const User = require('../src/models/User');

let mongo;
let app;
const tokens = {};

const tomorrow = () => {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

async function login(email) {
  const res = await request(app).post('/api/auth/login').send({ email, password: DEMO_PASSWORD });
  return res.body.token;
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('campus360-test'));
  await seed({ quiet: true });
  app = createApp();
  tokens.student = await login('student@campus360.edu');
  tokens.admin = await login('admin@campus360.edu');
  tokens.staff = await login('maintenance@campus360.edu');
  tokens.otherStaff = await login('electric@campus360.edu');
  tokens.faculty = await login('faculty@campus360.edu');
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

const auth = (t) => ({ Authorization: `Bearer ${t}` });

describe('auth', () => {
  test('wrong password -> 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'student@campus360.edu', password: 'nope123' });
    expect(res.status).toBe(401);
    expect(res.body.msg).toMatch(/incorrect/i);
  });

  test('no token -> 401', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });

  test('student opens an admin route -> 403', async () => {
    const res = await request(app).get('/api/analytics/overview').set(auth(tokens.student));
    expect(res.status).toBe(403);
  });

  test('cannot self-register as admin', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'X', email: 'x@x.com', password: 'secret1', role: 'admin' });
    expect(res.status).toBe(400);
  });

  test('student can register and gets a token', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'New Student', email: 'new@x.com', password: 'secret1' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.password).toBeUndefined();
  });
});

describe('service request workflow', () => {
  let id;

  test('missing category -> 400 with field error', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set(auth(tokens.student))
      .send({ title: 'Broken chair', description: 'Leg broken', location: 'CR-101' });
    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'category')).toBe(true);
  });

  test('raise -> auto-routed to department, SLA set', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set(auth(tokens.student))
      .field('title', 'Socket sparking')
      .field('description', 'Plug point sparks when used')
      .field('category', 'electrical')
      .field('priority', 'high')
      .field('location', 'Hostel B, Room 12');
    expect(res.status).toBe(201);
    expect(res.body.department.name).toBe('Maintenance');
    expect(res.body.status).toBe('raised');
    const hours = (new Date(res.body.dueAt) - new Date(res.body.createdAt)) / 3600000;
    expect(Math.round(hours)).toBe(24);
    id = res.body._id;
  });

  test('a 10 MB PDF is rejected as a photo', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set(auth(tokens.student))
      .field('title', 'x')
      .field('description', 'x')
      .field('category', 'it')
      .field('location', 'x')
      .attach('images', Buffer.alloc(10 * 1024 * 1024), { filename: 'big.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(400);
  });

  test('student cannot assign', async () => {
    const res = await request(app).patch(`/api/requests/${id}/assign`).set(auth(tokens.student)).send({});
    expect(res.status).toBe(403);
  });

  test('admin assigns to staff', async () => {
    const dep = await Department.findOne({ name: 'Maintenance' });
    const staff = await User.findOne({ email: 'maintenance@campus360.edu' });
    const res = await request(app)
      .patch(`/api/requests/${id}/assign`)
      .set(auth(tokens.admin))
      .send({ department: dep._id, assignedTo: staff._id });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('assigned');
  });

  test('other staff cannot start it -> 403', async () => {
    const res = await request(app).patch(`/api/requests/${id}/status`).set(auth(tokens.otherStaff)).send({ status: 'in_progress' });
    expect(res.status).toBe(403);
  });

  test('assigned staff starts, then must give a note to resolve', async () => {
    let res = await request(app).patch(`/api/requests/${id}/status`).set(auth(tokens.staff)).send({ status: 'in_progress' });
    expect(res.status).toBe(200);
    res = await request(app).patch(`/api/requests/${id}/status`).set(auth(tokens.staff)).send({ status: 'resolved' });
    expect(res.status).toBe(400);
    res = await request(app).patch(`/api/requests/${id}/status`).set(auth(tokens.staff)).send({ status: 'resolved', note: 'Socket replaced' });
    expect(res.status).toBe(200);
    expect(res.body.resolvedAt).toBeTruthy();
  });

  test('student closes with a low rating -> flagged', async () => {
    const res = await request(app).patch(`/api/requests/${id}/status`).set(auth(tokens.student)).send({ status: 'closed', rating: 2, comment: 'slow' });
    expect(res.status).toBe(200);
    expect(res.body.rating.stars).toBe(2);
    expect(res.body.rating.flagged).toBe(true);
    expect(res.body.history.map((h) => h.status)).toEqual(['raised', 'assigned', 'in_progress', 'resolved', 'closed']);
  });

  test('closed request cannot move again', async () => {
    const res = await request(app).patch(`/api/requests/${id}/status`).set(auth(tokens.student)).send({ status: 'in_progress' });
    expect(res.status).toBe(403);
  });
});

describe('facility booking', () => {
  let facility;
  beforeAll(async () => {
    facility = await Facility.findOne({ name: 'Computer Lab 2' });
  });

  test('book a free slot -> 201', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set(auth(tokens.faculty))
      .send({ facility: facility._id, date: tomorrow(), start: '10:00', end: '11:00', purpose: 'Lab' });
    expect(res.status).toBe(201);
  });

  test('overlapping slot -> 409 Conflict', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set(auth(tokens.student))
      .send({ facility: facility._id, date: tomorrow(), start: '10:30', end: '11:30', purpose: 'Study' });
    expect(res.status).toBe(409);
  });

  test('touching slot is fine', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set(auth(tokens.student))
      .send({ facility: facility._id, date: tomorrow(), start: '11:00', end: '12:00', purpose: 'Study' });
    expect(res.status).toBe(201);
  });
});

describe('SLA job', () => {
  test('marks overdue requests and escalates high priority', async () => {
    const student = await User.findOne({ email: 'student@campus360.edu' });
    const r = await ServiceRequest.create({
      title: 'Old issue',
      description: 'x',
      category: 'it',
      priority: 'high',
      location: 'x',
      raisedBy: student._id,
      dueAt: new Date(Date.now() - 1000),
    });
    const n = await checkSla();
    expect(n).toBeGreaterThanOrEqual(1);
    const after = await ServiceRequest.findById(r._id);
    expect(after.overdue).toBe(true);
    expect(after.escalated).toBe(true);
  });
});

describe('analytics', () => {
  test('admin gets KPIs', async () => {
    const res = await request(app).get('/api/analytics/overview').set(auth(tokens.admin));
    expect(res.status).toBe(200);
    expect(res.body.kpis).toHaveProperty('open');
    expect(res.body.weeklyTrend).toHaveLength(8);
  });
});
