import redis from '../state/redisClient.js';
import logger from './logger.js';

class HealthMonitor {
    async check() {
        const status = {
            redis: 'unknown',
            uptime: process.uptime(),
            timestamp: new Date()
        };

        try {
            if (redis.status === 'ready') {
                status.redis = 'healthy';
            } else {
                status.redis = 'unhealthy';
            }
        } catch (err) {
            status.redis = 'error';
            logger.error({ err }, 'Health check failed');
        }

        return status;
    }
}

const healthMonitor = new HealthMonitor();
export default healthMonitor;
