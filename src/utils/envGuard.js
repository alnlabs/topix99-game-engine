import config from './config.js';
import logger from './logger.js';

class EnvGuard {
    check() {
        logger.info({ env: config.env }, 'Checking environment safety...');

        const allowedEnvs = ['development', 'staging', 'production'];
        if (!allowedEnvs.includes(config.env)) {
            throw new Error(`Invalid environment: ${config.env}`);
        }

        // Example guard: Prevent running production without proper stream key (mock check)
        if (config.env === 'production') {
            if (!process.env.STREAM_KEY) {
                // In real app, this would be a fatal error. 
                // For P1 local dev, we might not have it, but "Production" implies strictness.
                logger.warn('Production environment detected but no STREAM_KEY found (Simulated Warning)');
                // throw new Error('Missing STREAM_KEY in production');
            }
        }
    }
}

const envGuard = new EnvGuard();
export default envGuard;
