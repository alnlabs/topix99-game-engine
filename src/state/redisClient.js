import Redis from 'ioredis';
import config from '../utils/config.js';
import logger from '../utils/logger.js';
import RedisMock from './redisMock.js';

let redis;

if (process.env.USE_MOCK_REDIS === 'true') {
    logger.info('Using In-Memory Redis Mock');
    redis = new RedisMock();
} else {
    redis = new Redis({
        host: config.redis.host,
        port: config.redis.port,
        db: config.redis.db,
        retryStrategy: (times) => {
            const delay = Math.min(times * 50, 2000);
            return delay;
        },
    });

    redis.on('connect', () => {
        logger.info('Connected to Redis');
    });

    redis.on('error', (err) => {
        logger.error({ err }, 'Redis connection error');
    });
}

export default redis;
