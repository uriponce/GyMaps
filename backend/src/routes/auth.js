import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { store } from '../store/index.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

const router = Router();

const credsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  display_name: z.string().trim().min(1).optional(),
});

router.post('/register', async (req, res, next) => {
  try {
    const { email, password, display_name } = credsSchema.parse(req.body);
    const existing = await store.getUserByEmail(email);
    if (existing) throw new HttpError(409, 'email already registered');
    const hash = await bcrypt.hash(password, 10);
    const user = await store.createUser({ email, password_hash: hash, display_name });
    const token = signToken(user);
    res.status(201).json({ token, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = credsSchema.pick({ email: true, password: true }).parse(req.body);
    const user = await store.getUserByEmail(email);
    if (!user) throw new HttpError(401, 'invalid credentials');
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw new HttpError(401, 'invalid credentials');
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await store.getUserById(req.user.id);
    if (!user) throw new HttpError(404, 'user not found');
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

function publicUser(u) {
  return { id: u.id, email: u.email, display_name: u.display_name };
}

export default router;
