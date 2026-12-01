const request = require('supertest');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const app = require('../server');
const User = require('../models/User');
const Doc = require('../models/Doc');
const Feedback = require('../models/Feedback');

dotenv.config();

let token = '';
let docId = '';
let docSlug = 'test-js-promises';

beforeAll(async function () {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';
  const testUri = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/devguide_test';
  await mongoose.connect(testUri);

  await Feedback.deleteMany({});
  await User.deleteMany({});
  await Doc.deleteMany({});

  const doc = await Doc.create({
    title: 'Test JS Promises',
    slug: docSlug,
    category: 'javascript',
    summary: 'Test summary',
    content: 'Test content',
  });
  docId = doc._id.toString();

  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email: 'test@example.com', password: 'password123' });
  token = res.body.token;
}, 15000);

afterAll(async function () {
  await Feedback.deleteMany({});
  await User.deleteMany({});
  await Doc.deleteMany({});
  await mongoose.connection.close();
}, 15000);

describe('Feedback API', function () {
  test('guest gets 401 when posting feedback', async function () {
    const res = await request(app)
      .post('/api/feedback/' + docId)
      .send({ helpful: true });
    expect(res.statusCode).toBe(401);
  });

  test('logged-in user can vote and update vote without duplicates', async function () {
    const first = await request(app)
      .post('/api/feedback/' + docId)
      .set('Authorization', 'Bearer ' + token)
      .send({ helpful: true });

    expect(first.statusCode).toBe(200);
    expect(first.body.helpfulCount).toBe(1);
    expect(first.body.notHelpfulCount).toBe(0);
    expect(first.body.myVote).toBe(true);

    const second = await request(app)
      .post('/api/feedback/' + docId)
      .set('Authorization', 'Bearer ' + token)
      .send({ helpful: false, comment: 'Needs more detail' });

    expect(second.statusCode).toBe(200);
    expect(second.body.helpfulCount).toBe(0);
    expect(second.body.notHelpfulCount).toBe(1);
    expect(second.body.myVote).toBe(false);

    const count = await Feedback.countDocuments({ docId: docId });
    expect(count).toBe(1);
  });
});

describe('Progress API', function () {
  test('logged-in user can toggle doc completion on and off', async function () {
    const addRes = await request(app)
      .post('/api/progress/' + docId)
      .set('Authorization', 'Bearer ' + token);

    expect(addRes.statusCode).toBe(200);
    expect(addRes.body.completed).toBe(true);

    const progressAfterAdd = await request(app)
      .get('/api/progress')
      .set('Authorization', 'Bearer ' + token);

    expect(progressAfterAdd.statusCode).toBe(200);
    expect(progressAfterAdd.body.completedSlugs).toContain(docSlug);

    const removeRes = await request(app)
      .post('/api/progress/' + docId)
      .set('Authorization', 'Bearer ' + token);

    expect(removeRes.statusCode).toBe(200);
    expect(removeRes.body.completed).toBe(false);

    const progressAfterRemove = await request(app)
      .get('/api/progress')
      .set('Authorization', 'Bearer ' + token);

    expect(progressAfterRemove.body.completedSlugs).not.toContain(docSlug);
  });
});

