import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config.js';
import { persistenceMode } from './store/index.js';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './routes/auth.js';
import gymRoutes from './routes/gyms.js';
import reviewRoutes from './routes/reviews.js';
import contributionRoutes from './routes/contributions.js';
import favoriteRoutes from './routes/favorites.js';

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
if (config.nodeEnv !== 'test') app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    persistence: persistenceMode,
    googlePlaces: Boolean(config.googlePlacesApiKey),
  });
});

app.use('/auth', authRoutes);
app.use('/gyms', gymRoutes);
app.use('/reviews', reviewRoutes);
app.use('/contributions', contributionRoutes);
app.use('/favorites', favoriteRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`GymMap API listening on http://localhost:${config.port}`);
  console.log(`  persistence: ${persistenceMode}`);
  console.log(`  google places: ${config.googlePlacesApiKey ? 'enabled' : 'mock (no key)'}`);
});
