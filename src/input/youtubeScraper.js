import { chromium } from 'playwright';
import logger from '../utils/logger.js';
import eventBus from '../core/eventBus.js';
import config from '../utils/config.js';

class YoutubeScraper {
    constructor() {
        this.browser = null;
        this.page = null;
        this.isScraping = false;
        this.processedIds = new Set();
    }

    async start(videoUrl) {
        if (this.isScraping) return;
        if (!videoUrl) {
            logger.error('No video URL provided for scraper');
            return;
        }

        this.isScraping = true;
        logger.info({ videoUrl }, 'Starting YouTube Scraper');

        try {
            this.browser = await chromium.launch({
                headless: true, // Set to false for debugging
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });

            this.page = await this.browser.newPage();

            // Go to the video page
            await this.page.goto(videoUrl, { waitUntil: 'networkidle' });

            // Handle cookie consent if needed or other popups (simplified for now)

            // Switch to Live Chat frame if it exists, or just look for the chat container
            // YouTube live chat often loads in an iframe or alongside.
            // We need to wait for the chat container.

            // Selector for chat items (yt-live-chat-text-message-renderer)
            const chatSelector = 'yt-live-chat-text-message-renderer';

            try {
                await this.page.waitForSelector(chatSelector, { timeout: 15000 });
                logger.info('Chat container found');
            } catch (e) {
                logger.warn('Chat container not found immediately, might be pop-out or disabled. Continuing to monitor...');
            }

            // Start observing
            this.scrapeLoop();

        } catch (err) {
            logger.error({ err }, 'Failed to start Playwright scraper');
            this.stop();
        }
    }

    async scrapeLoop() {
        if (!this.isScraping || !this.page) return;

        try {
            // Evaluate within the page context to get new messages
            const newMessages = await this.page.evaluate((lastKnownIds) => {
                const items = document.querySelectorAll('yt-live-chat-text-message-renderer');
                const messages = [];

                items.forEach(item => {
                    if (!item.id) return;

                    // Extract data
                    const author = item.querySelector('#author-name')?.textContent?.trim();
                    const message = item.querySelector('#message')?.textContent?.trim();

                    if (author && message) {
                        messages.push({
                            id: item.id,
                            author: author,
                            message: message,
                            timestamp: Date.now() // Approximation
                        });
                    }
                });

                return messages;
            }, []); // We handle ID filtering in Node to match state simpler

            // Filter and emit
            newMessages.forEach(msg => {
                if (!this.processedIds.has(msg.id)) {
                    this.processedIds.add(msg.id);

                    // Emit raw chat event
                    eventBus.emit('scraper:message', {
                        id: msg.id,
                        author: msg.author,
                        message: msg.message,
                        timestamp: new Date(msg.timestamp)
                    });

                    // Keep set size manageable
                    if (this.processedIds.size > 1000) {
                        const it = this.processedIds.values();
                        for (let i = 0; i < 200; i++) this.processedIds.delete(it.next().value);
                    }
                }
            });

        } catch (err) {
            logger.error({ err }, 'Error in scrape loop');
        }

        // Schedule next scrape
        if (this.isScraping) {
            setTimeout(() => this.scrapeLoop(), 1000); // 1s polling
        }
    }

    async stop() {
        this.isScraping = false;
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
        logger.info('YouTube Scraper stopped');
    }
}

const youtubeScraper = new YoutubeScraper();
export default youtubeScraper;
