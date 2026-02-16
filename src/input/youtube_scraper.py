import logging
import asyncio
from playwright.async_api import async_playwright
import time

logger = logging.getLogger(__name__)

class YoutubeScraper:
    def __init__(self):
        self.browser = None
        self.page = None
        self.is_scraping = False
        self.processed_ids = set()
        self.callback = None
        self.playwright = None

    async def start(self, video_url, callback):
        if self.is_scraping:
            return
        
        self.callback = callback
        self.is_scraping = True
        logger.info(f"Starting YouTube Scraper for {video_url}")

        try:
            self.playwright = await async_playwright().start()
            self.browser = await self.playwright.chromium.launch(headless=True)
            self.page = await self.browser.new_page()

            await self.page.goto(video_url, wait_until='networkidle')
            
            # Wait for chat frame or container
            # YouTube Live Chat is often in a separate frame or specific container
            # We look for the chat item renderer
            chat_selector = 'yt-live-chat-text-message-renderer'
            
            try:
                await self.page.wait_for_selector(chat_selector, timeout=15000)
                logger.info("Chat container found")
            except Exception:
                logger.warning("Chat container not found immediately. It might be empty or loading.")

            # Start the scraping loop
            asyncio.create_task(self._scrape_loop())

        except Exception as e:
            logger.error(f"Failed to start Playwright scraper: {e}")
            await self.stop()

    async def _scrape_loop(self):
        while self.is_scraping and self.page:
            try:
                # Execute JS to get new messages
                messages = await self.page.evaluate('''() => {
                    const items = document.querySelectorAll('yt-live-chat-text-message-renderer');
                    const results = [];
                    items.forEach(item => {
                        if (!item.id) return;
                        const author = item.querySelector('#author-name')?.textContent?.trim();
                        const message = item.querySelector('#message')?.textContent?.trim();
                        if (author && message) {
                            results.push({
                                id: item.id,
                                author: author,
                                message: message,
                                timestamp: Date.now()
                            });
                        }
                    });
                    return results;
                }''')

                for msg in messages:
                    if msg['id'] not in self.processed_ids:
                        self.processed_ids.add(msg['id'])
                        
                        # Prune processed IDs if too large
                        if len(self.processed_ids) > 1000:
                            # Simple prune: clear half (not optimal but prevents memory leak)
                            # In a real app we'd remove oldest, but sets are unordered.
                            # Just clearing/resetting might cause dups if they are still on screen.
                            # Better to keep last N?
                            pass 

                        # Emit
                        if self.callback:
                            try:
                                # If callback is async, await it
                                if asyncio.iscoroutinefunction(self.callback):
                                    await self.callback(msg)
                                else:
                                    # Run sync callback in thread to avoid blocking loop
                                    await asyncio.to_thread(self.callback, msg)
                            except Exception as e:
                                logger.error(f"Error in callback: {e}")

            except Exception as e:
                logger.error(f"Error in scrape loop: {e}")

            await asyncio.sleep(1)

    async def stop(self):
        self.is_scraping = False
        if self.page:
            await self.page.close()
            self.page = None
        if self.browser:
            await self.browser.close()
            self.browser = None
        if self.playwright:
            await self.playwright.stop()
            self.playwright = None
        logger.info("YouTube Scraper stopped")

youtube_scraper = YoutubeScraper()
