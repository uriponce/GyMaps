import { Router } from 'express';
import { z } from 'zod';
import { store } from '../store/index.js';
import {
  fetchAndPersistNearby,
  enrichGym,
  enrichGymList,
  hydrateDetailsFromGoogle,
} from '../services/gymService.js';
import { HttpError } from '../middleware/error.js';

const router = Router();

const nearbyQuery = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().positive().max(50000).optional(),
});

router.get('/', async (req, res, next) => {
  try {
    const { lat, lng, radius } = nearbyQuery.parse(req.query);
    const radiusMeters = radius ?? 3000;

    await fetchAndPersistNearby({ lat, lng, radiusMeters });

    const nearby = await store.listGymsNear({
      lat,
      lng,
      radiusKm: radiusMeters / 1000,
    });
    const enriched = await enrichGymList(nearby);
    res.json({ gyms: enriched });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const gym = await store.getGymById(req.params.id);
    if (!gym) throw new HttpError(404, 'gym not found');
    await hydrateDetailsFromGoogle(gym);
    const enriched = await enrichGym(gym);
    res.json({ gym: enriched });
  } catch (err) {
    next(err);
  }
});

export default router;
