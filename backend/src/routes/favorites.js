import { Router } from 'express';
import { z } from 'zod';
import { store } from '../store/index.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { enrichGymList } from '../services/gymService.js';

const router = Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { gym_id } = z.object({ gym_id: z.string().uuid() }).parse(req.body);
    const gym = await store.getGymById(gym_id);
    if (!gym) throw new HttpError(404, 'gym not found');
    const result = await store.toggleFavorite({ user_id: req.user.id, gym_id });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const favs = await store.listFavoritesForUser(req.user.id);
    res.json({ favorites: favs });
  } catch (err) {
    next(err);
  }
});

router.get('/gyms', requireAuth, async (req, res, next) => {
  try {
    const favs = await store.listFavoritesForUser(req.user.id);
    const rawGyms = await Promise.all(favs.map((f) => store.getGymById(f.gym_id)));
    const existing = rawGyms.filter(Boolean);
    const gyms = await enrichGymList(existing);
    res.json({ gyms });
  } catch (err) {
    next(err);
  }
});

export default router;
