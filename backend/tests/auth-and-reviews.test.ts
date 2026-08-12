import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { initSchema, db } from '../src/db/index.js';

let app: ReturnType<typeof createApp>;
let stayId: number;

beforeAll(() => {
  initSchema();
  const result = db
    .prepare(
      `INSERT INTO stays (title, description, city, country, price_per_night, max_guests, image_url, amenities)
       VALUES ('Review Test Stay', 'desc', 'City', 'Country', 50, 4, 'https://example.com/a.jpg', '[]')`
    )
    .run();
  stayId = result.lastInsertRowid as number;
  app = createApp();
});

describe('Auth flow', () => {
  const credentials = { name: 'Test User', email: 'test@example.com', password: 'password123' };

  it('registers a new user and returns a token', async () => {
    const res = await request(app).post('/auth/register').send(credentials);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe(credentials.email);
  });

  it('rejects duplicate registration', async () => {
    const res = await request(app).post('/auth/register').send(credentials);
    expect(res.status).toBe(409);
  });

  it('logs in with correct credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: credentials.email, password: credentials.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it('rejects login with wrong password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: credentials.email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  it('rejects /auth/me without a token', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Reviews', () => {
  it('starts with no reviews for a fresh stay', async () => {
    const res = await request(app).get(`/stays/${stayId}/reviews`);
    expect(res.status).toBe(200);
    expect(res.body.reviews).toEqual([]);
  });

  it('creates a review anonymously with a provided name', async () => {
    const res = await request(app)
      .post(`/stays/${stayId}/reviews`)
      .send({ authorName: 'Anon Guest', rating: 4, comment: 'Pretty good stay overall.' });
    expect(res.status).toBe(201);
    expect(res.body.author_name).toBe('Anon Guest');
    expect(res.body.rating).toBe(4);
  });

  it('rejects a review with an out-of-range rating', async () => {
    const res = await request(app)
      .post(`/stays/${stayId}/reviews`)
      .send({ authorName: 'Anon Guest', rating: 7, comment: 'Too high a rating' });
    expect(res.status).toBe(400);
  });

  it('rejects a review for a nonexistent stay', async () => {
    const res = await request(app)
      .post(`/stays/999999/reviews`)
      .send({ authorName: 'Anon Guest', rating: 3, comment: 'Does not matter' });
    expect(res.status).toBe(404);
  });
});
