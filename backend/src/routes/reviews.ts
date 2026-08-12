import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { ApiError } from '../middleware/errorHandler.js';
import { optionalAuth } from '../middleware/auth.js';
import type { ReviewRow } from '../types.js';

export const reviewsRouter = Router({ mergeParams: true });

const createReviewSchema = z.object({
  authorName: z.string().trim().min(1, 'Name is required').max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1, 'Comment is required').max(2000),
});

// GET /stays/:stayId/reviews
reviewsRouter.get('/', (req, res) => {
  const stayId = Number((req.params as { stayId: string }).stayId);
  if (Number.isNaN(stayId)) throw new ApiError(400, 'Invalid stay id');

  const stay = db.prepare('SELECT id FROM stays WHERE id = ?').get(stayId);
  if (!stay) throw new ApiError(404, 'Stay not found');

  const reviews = db
    .prepare('SELECT * FROM reviews WHERE stay_id = ? ORDER BY created_at DESC')
    .all(stayId) as ReviewRow[];

  res.json({ reviews, count: reviews.length });
});

// POST /stays/:stayId/reviews
reviewsRouter.post('/', optionalAuth, (req, res) => {
  const stayId = Number((req.params as { stayId: string }).stayId);
  if (Number.isNaN(stayId)) throw new ApiError(400, 'Invalid stay id');

  const stay = db.prepare('SELECT id FROM stays WHERE id = ?').get(stayId);
  if (!stay) throw new ApiError(404, 'Stay not found');

  const parsed = createReviewSchema.parse(req.body);

  const result = db
    .prepare(
      `INSERT INTO reviews (stay_id, user_id, author_name, rating, comment)
       VALUES (@stayId, @userId, @authorName, @rating, @comment)`
    )
    .run({
      stayId,
      userId: req.user?.id ?? null,
      authorName: req.user?.name ?? parsed.authorName,
      rating: parsed.rating,
      comment: parsed.comment,
    });

  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(result.lastInsertRowid) as ReviewRow;
  res.status(201).json(review);
});
