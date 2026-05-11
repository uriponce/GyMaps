import { Router } from 'express';
import { z } from 'zod';
import { store } from '../store/index.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

const router = Router();

const schema = z.object({
  gym_id: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = schema.parse(req.body);
    const gym = await store.getGymById(data.gym_id);
    if (!gym) throw new HttpError(404, 'gym not found');
    const review = await store.addReview({ ...data, user_id: req.user.id });
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const gymId = z.string().uuid().parse(req.query.gym_id);
    res.json({ reviews: await store.listReviewsForGym(gymId) });
  } catch (err) {
    next(err);
  }
});

export default router;
