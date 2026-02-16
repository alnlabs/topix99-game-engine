import { EventEmitter } from 'events';
import logger from '../utils/logger.js';

class EventBus extends EventEmitter {
    constructor() {
        super();
        this.on('error', (err) => {
            logger.error({ err }, 'Uncaught EventBus error');
        });
    }

    emit(event, ...args) {
        logger.debug({ event, args }, 'Event emitted');
        return super.emit(event, ...args);
    }
}

const eventBus = new EventBus();
export default eventBus;
