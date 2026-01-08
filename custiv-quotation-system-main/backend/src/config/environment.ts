import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Hardcode the MongoDB URI for testing
const MONGODB_ATLAS_URI = 'mongodb+srv://pjadwanibe21:prem1234@cluster0.sho3y.mongodb.net/custiv-quotation';

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: MONGODB_ATLAS_URI, // Use the hardcoded URI
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  currencyApiKey: process.env.CURRENCY_API_KEY || 'demo_key',
  logLevel: process.env.LOG_LEVEL || 'info',
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
} as const;

// Log config for debugging
console.log('Configuration:', {
  nodeEnv: config.nodeEnv,
  mongodbUri: config.mongodbUri
});

export const isDevelopment = config.nodeEnv === 'development';
export const isProduction = config.nodeEnv === 'production';
