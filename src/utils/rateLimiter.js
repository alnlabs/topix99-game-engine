import logger from './logger.js';

class RateLimiter {
    constructor(windowMs = 5000, maxRequests = 5) {
        this.windowMs = windowMs;
        this.maxRequests = maxRequests;
        this.requests = new Map(); // userId -> [timestamp, timestamp]
    }

    isRateLimited(userId) {
        const now = Date.now();
        const timestamps = this.requests.get(userId) || [];

        // Filter out old timestamps
        const validTimestamps = timestamps.filter(ts => now - ts < this.windowMs);

        if (validTimestamps.length >= this.maxRequests) {
            logger.debug({ userId }, 'Rate limited');
            return true;
        }

        validTimestamps.push(now);
        this.requests.set(userId, validTimestamps);
        return false;
    }

    // Clean up old entries periodically if needed, 
    // but for now memory growth is acceptable for P1 local
}

const rateLimiter = new RateLimiter();
export default rateLimiter;
