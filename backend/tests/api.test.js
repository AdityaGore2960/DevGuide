const request = require('supertest');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const app = require('../server');
const User = require('../models/User');
const Doc = require('../models/Doc');
const Feedback = require('../models/Feedback');

dotenv.config();

let token = '';
let adminToken = '';
let docId = '';
let docSlug = 'test-js-promises';
let draftSlug = 'test-draft-doc';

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
    group: 'Async',
    order: 1,
    difficulty: 'intermediate',
    status: 'published',
    summary: 'Test summary for promises',
    content: 'Test content',
  });
  docId = doc._id.toString();

  await Doc.create({
    title: 'Test Draft Topic',
    slug: draftSlug,
    category: 'javascript',
    group: 'Async',
    order: 2,
    status: 'draft',
    summary: 'Draft summary',
    content: 'Draft content',
  });

  const userRes = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email: 'test@example.com', password: 'password123' });
  token = userRes.body.token;

  const adminRes = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Admin User', email: 'admin@example.com', password: 'password123' });
  await User.updateOne({ email: 'admin@example.com' }, { role: 'admin' });
  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@example.com', password: 'password123' });
  adminToken = adminLogin.body.token;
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

describe('Docs Library API', function () {
  test('draft docs are hidden from public routes', async function () {
    const listRes = await request(app).get('/api/docs');
    expect(listRes.statusCode).toBe(200);
    const slugs = listRes.body.map(function (d) { return d.slug; });
    expect(slugs).toContain(docSlug);
    expect(slugs).not.toContain(draftSlug);

    const detailRes = await request(app).get('/api/docs/' + draftSlug);
    expect(detailRes.statusCode).toBe(404);
  });

  test('partial word search finds matching published docs', async function () {
    const res = await request(app).get('/api/docs/search?q=prom');
    expect(res.statusCode).toBe(200);
    expect(res.body.results.length).toBeGreaterThan(0);
    expect(res.body.results[0].slug).toBe(docSlug);
  });

  test('search pagination respects limit and page', async function () {
    const res = await request(app).get('/api/docs/search?q=test&limit=1&page=1');
    expect(res.statusCode).toBe(200);
    expect(res.body.results.length).toBe(1);
    expect(res.body.page).toBe(1);
    expect(res.body.totalPages).toBeGreaterThanOrEqual(1);
  });

  test('tree route returns category -> group -> topics shape', async function () {
    const res = await request(app).get('/api/docs/tree');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].category).toBe('javascript');
    expect(Array.isArray(res.body[0].groups)).toBe(true);
    expect(res.body[0].groups[0].topics[0].slug).toBe(docSlug);
  });

  test('readTimeMinutes is calculated automatically from content length', async function () {
    const words = new Array(450).fill('word').join(' ');
    const res = await request(app)
      .post('/api/docs')
      .set('Authorization', 'Bearer ' + adminToken)
      .send({
        title: 'Long Read Doc',
        slug: 'long-read-doc',
        category: 'javascript',
        content: words,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.readTimeMinutes).toBe(3);
  });
});
