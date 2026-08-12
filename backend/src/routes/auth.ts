import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db/index.js';
import { ApiError } from '../middleware/errorHandler.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import type { UserRow } from '../types.js';

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(200),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

function toPublicUser(user: UserRow) {
  return { id: user.id, email: user.email, name: user.name };
}

// POST /auth/register
authRouter.post('/register', (req, res) => {
  const parsed = registerSchema.parse(req.body);

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(parsed.email);
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const passwordHash = bcrypt.hashSync(parsed.password, 10);
  const result = db
    .prepare('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)')
    .run(parsed.email, passwordHash, parsed.name);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as UserRow;
  const token = signToken(toPublicUser(user));

  res.status(201).json({ token, user: toPublicUser(user) });
});

// POST /auth/login
authRouter.post('/login', (req, res) => {
  const parsed = loginSchema.parse(req.body);

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(parsed.email) as UserRow | undefined;
  if (!user || !bcrypt.compareSync(parsed.password, user.password_hash)) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken(toPublicUser(user));
  res.json({ token, user: toPublicUser(user) });
});

// GET /auth/me
authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});
