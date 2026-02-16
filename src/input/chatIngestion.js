import { EventEmitter } from 'events';
import logger from '../utils/logger.js';
import eventBus from '../core/eventBus.js';
import { parseAnswer, validateAnswer } from './answerParser.js';
import rateLimiter from '../utils/rateLimiter.js';
import youtubeScraper from './youtubeScraper.js';

class ChatIngestion extends EventEmitter {
    constructor() {
        super();
        this.isListening = false;
        this.mockInterval = null;
    }

    start() {
        if (this.isListening) return;
        this.isListening = true;
        logger.info('Chat ingestion started');

        // Wire up scraper events
        eventBus.on('scraper:message', (msg) => {
            this.processMessage(msg);
        });

        if (process.env.USE_YOUTUBE_SCRAPER === 'true') {
            const url = process.env.YOUTUBE_VIDEO_URL;
            if (url) {
                youtubeScraper.start(url);
            } else {
                logger.warn('USE_YOUTUBE_SCRAPER is true but YOUTUBE_VIDEO_URL is missing. Falling back to mock.');
                this.startMockChat();
            }
        } else {
            // Default to mock for local dev if scraper not explicitly enabled
            this.startMockChat();
        }
    }

    stop() {
        this.isListening = false;
        if (this.mockInterval) {
            clearInterval(this.mockInterval);
            this.mockInterval = null;
        }
        youtubeScraper.stop();
        logger.info('Chat ingestion stopped');
    }

    startMockChat() {
        // Simulate incoming chat messages every 1-3 seconds
        this.mockInterval = setInterval(() => {
            const mockUsers = ['UserA', 'UserB', 'UserC', 'UserD'];
            const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)];

            // 50% chance of valid answer
            const isAnswer = Math.random() > 0.5;
            const message = isAnswer
                ? `${Math.floor(Math.random() * 5) + 1}IN` // "3IN"
                : 'Hello world';

            this.processMessage({
                id: Date.now().toString(),
                author: randomUser,
                message: message,
                timestamp: new Date()
            });

        }, 2000);
    }

    processMessage(chatMessage) {
        if (rateLimiter.isRateLimited(chatMessage.author)) {
            logger.debug({ user: chatMessage.author }, 'Rate limit exceeded');
            return;
        }

        // Emit event for local consumption (and forwarding to Game Server)
        eventBus.emit('chat:message', {
            user: chatMessage.author,
            message: chatMessage.message,
            platform: 'youtube', // or source
            timestamp: new Date()
        });

        // 2. Parse
        const parsed = parseAnswer(chatMessage.message);

        if (parsed) {
            if (validateAnswer(parsed)) {
                logger.debug({ author: chatMessage.author, parsed }, 'Valid answer received');
                eventBus.emit('input:answer', {
                    user: chatMessage.author,
                    answer: parsed.value,
                    raw: parsed.raw
                });
            }
        } else {
            // Just a chat message
            eventBus.emit('input:chat', chatMessage);
        }
    }
}

const chatIngestion = new ChatIngestion();
export default chatIngestion;
