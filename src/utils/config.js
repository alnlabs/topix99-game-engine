import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root
dotenv.config({ path: path.join(__dirname, '../../.env') });

export default {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    db: parseInt(process.env.REDIS_DB || '0', 10),
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
  // youtube-real, youtube-test, web-ui
  streamTarget: process.env.STREAM_TARGET || 'web-ui',
  rtmp: {
    real: process.env.RTMP_URL_REAL,
    test: process.env.RTMP_URL_TEST,
    // Fallback or dynamic
    current: process.env.RTMP_URL
  }
};
