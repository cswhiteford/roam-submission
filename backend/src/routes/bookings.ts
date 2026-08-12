import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { ApiError } from '../middleware/errorHandler.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import type { BookingRow, StayRow } from '../types.js';

export const bookingsRouter = Router();

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected date in YYYY-MM-DD format');

const createBookingSchema = z
  .object({
    stayId: z.number().int().positive(),
    guestName: z.string().trim().min(1).max(120),
    guestEmail: z.string().trim().email(),
    checkIn: dateSchema,
    checkOut: dateSchema,
    guests: z.number().int().min(1).max(20),
  })
  .refine((data) => new Date(data.checkOut) > new Date(data.checkIn), {
    message: 'checkOut must be after checkIn',
    path: ['checkOut'],
  });

function nightsBetween(checkIn: string, checkOut: string): number {
  const ms = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

/** A stay is unavailable for a range if any existing confirmed booking overlaps it. */
function hasOverlap(stayId: number, checkIn: string, checkOut: string): boolean {
  const overlap = db
    .prepare(
      `SELECT COUNT(*) as count FROM bookings
       WHERE stay_id = ? AND status = 'confirmed'
       AND check_in < ? AND check_out > ?`
    )
    .get(stayId, checkOut, checkIn) as { count: number };
  return overlap.count > 0;
}

// GET /stays/:stayId/availability?checkIn=&checkOut=
export const availabilityRouter = Router({ mergeParams: true });
availabilityRouter.get('/', (req, res) => {
  const stayId = Number((req.params as { stayId: string }).stayId);
  const { checkIn, checkOut } = req.query;

  if (Number.isNaN(stayId)) throw new ApiError(400, 'Invalid stay id');
  const parsed = z.object({ checkIn: dateSchema, checkOut: dateSchema }).safeParse({ checkIn, checkOut });
  if (!parsed.success) throw new ApiError(400, 'checkIn and checkOut (YYYY-MM-DD) are required');

  const stay = db.prepare('SELECT * FROM stays WHERE id = ?').get(stayId) as StayRow | undefined;
  if (!stay) throw new ApiError(404, 'Stay not found');

  const nights = nightsBetween(parsed.data.checkIn, parsed.data.checkOut);
  if (nights < 1) throw new ApiError(400, 'checkOut must be after checkIn');

  const available = !hasOverlap(stayId, parsed.data.checkIn, parsed.data.checkOut);
  const totalPrice = Math.round(nights * stay.price_per_night * 100) / 100;

  res.json({ available, nights, pricePerNight: stay.price_per_night, totalPrice });
});

// POST /bookings
bookingsRouter.post('/', optionalAuth, (req, res) => {
  const parsed = createBookingSchema.parse(req.body);

  const stay = db.prepare('SELECT * FROM stays WHERE id = ?').get(parsed.stayId) as StayRow | undefined;
  if (!stay) throw new ApiError(404, 'Stay not found');

  if (parsed.guests > stay.max_guests) {
    throw new ApiError(400, `This stay accommodates a maximum of ${stay.max_guests} guests`);
  }

  const nights = nightsBetween(parsed.checkIn, parsed.checkOut);
  if (nights < 1) throw new ApiError(400, 'checkOut must be after checkIn');

  if (hasOverlap(parsed.stayId, parsed.checkIn, parsed.checkOut)) {
    throw new ApiError(409, 'This stay is not available for the selected dates');
  }

  const totalPrice = Math.round(nights * stay.price_per_night * 100) / 100;

  // Payment is mocked: we simulate a successful charge synchronously.
  // In production this would call a payment provider and only insert on success.
  const result = db
    .prepare(
      `INSERT INTO bookings (stay_id, user_id, guest_name, guest_email, check_in, check_out, guests, total_price, status)
       VALUES (@stayId, @userId, @guestName, @guestEmail, @checkIn, @checkOut, @guests, @totalPrice, 'confirmed')`
    )
    .run({
      stayId: parsed.stayId,
      userId: req.user?.id ?? null,
      guestName: parsed.guestName,
      guestEmail: parsed.guestEmail,
      checkIn: parsed.checkIn,
      checkOut: parsed.checkOut,
      guests: parsed.guests,
      totalPrice,
    });

  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(result.lastInsertRowid) as BookingRow;
  res.status(201).json(booking);
});

// GET /bookings/mine - requires auth
bookingsRouter.get('/mine', requireAuth, (req, res) => {
  const bookings = db
    .prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user!.id) as BookingRow[];
  res.json({ bookings, count: bookings.length });
});
