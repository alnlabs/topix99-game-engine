import eventBus from './eventBus.js';
import logger from '../utils/logger.js';

class Timer {
    constructor() {
        this.startTime = 0;
        this.duration = 0;
        this.intervalId = null;
        this.remaining = 0;
    }

    start(durationSeconds) {
        this.stop();
        this.duration = durationSeconds;
        this.startTime = Date.now();
        this.remaining = durationSeconds;

        logger.info({ durationSeconds }, 'Timer started');
        eventBus.emit('timer:start', { duration: durationSeconds });

        this.intervalId = setInterval(() => {
            this.tick();
        }, 1000);
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
            logger.info('Timer stopped');
            eventBus.emit('timer:stop');
        }
    }

    tick() {
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        this.remaining = Math.max(0, this.duration - elapsed);

        eventBus.emit('timer:tick', { remaining: this.remaining });

        if (this.remaining <= 0) {
            this.stop();
            eventBus.emit('timer:end');
        }
    }

    getRemaining() {
        return this.remaining;
    }
}

const timer = new Timer();
export default timer;
