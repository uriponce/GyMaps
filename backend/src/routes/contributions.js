import { Router } from 'express';
import { z } from 'zod';
import { store } from '../store/index.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

const router = Router();

// Multiple contributions per field are allowed — we never overwrite.
const schema = z.object({
  gym_id: z.string().uuid(),
  field: z.enum(['price', 'activities', 'benefits', 'description']),
  value: z.union([
    z.string().trim().min(1).max(2000),
    z.number(),
    z.array(z.string().trim().min(1).max(120)).max(30),
  ]),
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const data = schema.parse(req.body);
    const gym = await store.getGymById(data.gym_id);
    if (!gym) throw new HttpError(404, 'gym not found');
    const contribution = await store.addContribution({ ...data, user_id: req.user.id });
    res.status(201).json({ contribution });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const gymId = z.string().uuid().parse(req.query.gym_id);
    res.json({ contributions: await store.listContributionsForGym(gymId) });
  } catch (err) {
    next(err);
  }
});

export default router;
