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
       VALUES ('Test Stay', 'A place for tests', 'Testville', 'Testland', 100, 2, 'https://example.com/a.jpg', '[]')`
    )
    .run();
  stayId = result.lastInsertRowid as number;
  app = createApp();
});

describe('GET /stays', () => {
  it('returns the seeded stay', async () => {
    const res = await request(app).get('/stays');
    expect(res.status).toBe(200);
    expect(res.body.stays.length).toBeGreaterThanOrEqual(1);
    expect(res.body.stays[0]).toHaveProperty('amenities');
    expect(Array.isArray(res.body.stays[0].amenities)).toBe(true);
  });

  it('filters by city', async () => {
    const res = await request(app).get('/stays?city=Testville');
    expect(res.status).toBe(200);
    expect(res.body.stays.every((s: { city: string }) => s.city === 'Testville')).toBe(true);
  });

  it('returns 404 for a nonexistent stay', async () => {
    const res = await request(app).get('/stays/999999');
    expect(res.status).toBe(404);
  });
});

describe('POST /bookings', () => {
  const validBooking = () => ({
    stayId,
    guestName: 'Jane Doe',
    guestEmail: 'jane@example.com',
    checkIn: '2027-01-10',
    checkOut: '2027-01-13',
    guests: 2,
  });

  it('creates a booking and computes the correct total price', async () => {
    const res = await request(app).post('/bookings').send(validBooking());
    expect(res.status).toBe(201);
    expect(res.body.total_price).toBe(300); // 3 nights * 100
    expect(res.body.status).toBe('confirmed');
  });

  it('rejects a booking that overlaps an existing confirmed booking', async () => {
    const res = await request(app)
      .post('/bookings')
      .send({ ...validBooking(), checkIn: '2027-01-11', checkOut: '2027-01-12' });
    expect(res.status).toBe(409);
  });

  it('allows a booking on adjacent, non-overlapping dates', async () => {
    const res = await request(app)
      .post('/bookings')
      .send({ ...validBooking(), checkIn: '2027-01-13', checkOut: '2027-01-15' });
    expect(res.status).toBe(201);
  });

  it('rejects a booking exceeding max guests', async () => {
    const res = await request(app)
      .post('/bookings')
      .send({ ...validBooking(), checkIn: '2027-02-01', checkOut: '2027-02-03', guests: 10 });
    expect(res.status).toBe(400);
  });

  it('rejects an invalid payload with a 400 and validation details', async () => {
    const res = await request(app).post('/bookings').send({ stayId });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('rejects checkOut before checkIn', async () => {
    const res = await request(app)
      .post('/bookings')
      .send({ ...validBooking(), checkIn: '2027-03-05', checkOut: '2027-03-01' });
    expect(res.status).toBe(400);
  });
});
