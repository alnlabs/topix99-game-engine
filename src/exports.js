// Core Components
import engine from './core/engine.js';
import roundManager from './core/roundManager.js';
import scoreEngine from './core/scoreEngine.js';
import eventBus from './core/eventBus.js';
import timer from './core/timer.js';

// Input Components
import chatIngestion from './input/chatIngestion.js';
import { parseAnswer, validateAnswer } from './input/answerParser.js';
import youtubeScraper from './input/youtubeScraper.js';

// State Components
import redis from './state/redisClient.js';

// Utils
import topixApiClient from './utils/topixApi.js';
import logger from './utils/logger.js';
import config from './utils/config.js';
import gameBridge from './core/gameBridge.js';

// Export everything as a structured library
export {
    // Singletons (default instances)
    engine,
    roundManager,
    scoreEngine,
    eventBus,
    timer,
    chatIngestion,
    youtubeScraper,
    redis,
    topixApiClient,
    logger,
    config,

    // Phase 3
    gameBridge,

    // Functions
    parseAnswer,
    validateAnswer
};

// Also export default as the Engine instance for simple import
export default engine;
