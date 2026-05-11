import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'dev-insecure-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  googlePlacesApiKey: process.env.GOOGLE_PLACES_API_KEY || '',
  databaseUrl: process.env.DATABASE_URL || '',
};

export const hasDatabase = Boolean(config.databaseUrl);
export const hasGooglePlaces = Boolean(config.googlePlacesApiKey);
