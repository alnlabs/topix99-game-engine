import eventBus from './eventBus.js';
import logger from '../utils/logger.js';
import roundManager from './roundManager.js';
import chatIngestion from '../input/chatIngestion.js';
import scoreEngine from './scoreEngine.js'; // Ensure this is initialized

class Engine {
    constructor() {
        this.isRunning = false;
    }

    async start() {
        if (this.isRunning) return;
        this.isRunning = true;

        logger.info('Engine starting...');

        // Hook up events
        this.setupEventHandlers();

        // Start subsystems
        chatIngestion.start();
        roundManager.startSession();

        logger.info('Engine started');
    }

    stop() {
        this.isRunning = false;
        chatIngestion.stop();
        logger.info('Engine stopped');
    }

    setupEventHandlers() {
        eventBus.on('input:answer', (data) => {
            this.handleAnswer(data);
        });

        eventBus.on('round:end', (data) => {
            this.handleRoundEnd(data);
        });
    }

    async handleAnswer(data) {
        if (roundManager.state !== 'ROUND_ACTIVE') {
            logger.debug('Ignored answer (round not active)');
            return;
        }

        // In a real game, we'd check if the answer is correct here.
        // For Phase 1 (Core), we just accept valid formatted answers and give points.
        // Since we don't have game logic yet (Phase 3), let's just pretend all inputs are "valid attempts"
        // and maybe randomly award points or just log it.

        // For demonstration, let's award 10 points for every valid input format
        await scoreEngine.addScore(data.user, data.user, 10);
    }

    handleRoundEnd(data) {
        logger.info({ round: data.roundNumber }, 'Round ended, calculating results...');
        // In future: calculate round winner, etc.
    }
}

const engine = new Engine();
export default engine;
