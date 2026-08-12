import { Router } from 'express';
import { db } from '../db/index.js';
import { ApiError } from '../middleware/errorHandler.js';
import type { StayResponse, StayRow } from '../types.js';

export const staysRouter = Router();

function toStayResponse(row: StayRow & { rating_avg: number | null; review_count: number }): StayResponse {
  return {
    ...row,
    amenities: JSON.parse(row.amenities) as string[],
    rating_avg: row.rating_avg !== null ? Math.round(row.rating_avg * 10) / 10 : null,
  };
}

const STAY_SELECT = `
  SELECT
    s.*,
    AVG(r.rating) as rating_avg,
    COUNT(r.id) as review_count
  FROM stays s
  LEFT JOIN reviews r ON r.stay_id = s.id
`;

// GET /stays?city=&minPrice=&maxPrice=&guests=
staysRouter.get('/', (req, res) => {
  const { city, minPrice, maxPrice, guests } = req.query;

  const conditions: string[] = [];
  const params: Record<string, unknown> = {};

  if (typeof city === 'string' && city.trim()) {
    conditions.push('(s.city LIKE @city OR s.country LIKE @city OR s.title LIKE @city)');
    params.city = `%${city.trim()}%`;
  }
  if (typeof minPrice === 'string' && !Number.isNaN(Number(minPrice))) {
    conditions.push('s.price_per_night >= @minPrice');
    params.minPrice = Number(minPrice);
  }
  if (typeof maxPrice === 'string' && !Number.isNaN(Number(maxPrice))) {
    conditions.push('s.price_per_night <= @maxPrice');
    params.maxPrice = Number(maxPrice);
  }
  if (typeof guests === 'string' && !Number.isNaN(Number(guests))) {
    conditions.push('s.max_guests >= @guests');
    params.guests = Number(guests);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `${STAY_SELECT} ${where} GROUP BY s.id ORDER BY s.id ASC`;

  const rows = db.prepare(query).all(params) as (StayRow & { rating_avg: number | null; review_count: number })[];
  const stays = rows.map(toStayResponse);

  res.json({ stays, count: stays.length });
});

// GET /stays/:id
staysRouter.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) throw new ApiError(400, 'Invalid stay id');

  const row = db.prepare(`${STAY_SELECT} WHERE s.id = @id GROUP BY s.id`).get({ id }) as
    | (StayRow & { rating_avg: number | null; review_count: number })
    | undefined;

  if (!row) throw new ApiError(404, 'Stay not found');

  res.json(toStayResponse(row));
});
