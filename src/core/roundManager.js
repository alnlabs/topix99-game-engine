import eventBus from './eventBus.js';
import logger from '../utils/logger.js';
import timer from './timer.js';

const ROUND_DURATION = 15; // seconds
const INTERMISSION_DURATION = 5;

class RoundManager {
    constructor() {
        this.roundNumber = 0;
        this.currentRound = 0; // New property
        this.currentPayload = {}; // New property
        this.state = 'IDLE'; // IDLE, ROUND_ACTIVE, INTERMISSION
    }

    startSession() {
        logger.info('Starting game session');
        this.roundNumber = 0;
        this.currentRound = 0; // Reset currentRound as well
        this.startRound(); // Call startRound instead of nextRound
    }

    startRound(payload = {}) {
        if (this.state === 'ROUND_ACTIVE') {
            logger.warn('Cannot start round: Round already active');
            return;
        }

        this.state = 'ROUND_ACTIVE';
        this.currentRound++;

        // Store payload for validation and other uses
        this.currentPayload = payload;

        logger.info({ round: this.currentRound, payload }, 'Starting round');

        // Emit with payload so RenderEngine knows what to show
        eventBus.emit('round:start', {
            roundNumber: this.currentRound,
            ...payload
        });

        timer.start(15, () => this.endRound());
    }

    endRound() {
        this.state = 'INTERMISSION';
        eventBus.emit('round:end', { roundNumber: this.roundNumber });
        timer.start(INTERMISSION_DURATION);
    }

    handleTimerEnd() {
        if (this.state === 'ROUND_ACTIVE') {
            this.endRound();
        } else if (this.state === 'INTERMISSION') {
            this.nextRound();
        }
    }
}

const roundManager = new RoundManager();

// Listen to timer events to trigger state changes
eventBus.on('timer:end', () => {
    roundManager.handleTimerEnd();
});

export default roundManager;
