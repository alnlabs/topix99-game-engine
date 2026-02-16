import logging
import threading
import time
import random
import asyncio
import os
from .youtube_scraper import youtube_scraper

logger = logging.getLogger(__name__)

class ChatIngestion:
    def __init__(self, callback):
        self.callback = callback # Function to call with message data
        self.is_running = False
        self.thread = None

    def start(self):
        if self.is_running:
            return
        self.is_running = True
        
        # Check for YouTube URL
        youtube_url = os.getenv("YOUTUBE_VIDEO_URL")
        
        if youtube_url and os.getenv("USE_YOUTUBE_SCRAPER", "false").lower() == "true":
             self.thread = threading.Thread(target=self._run_scraper_loop, args=(youtube_url,), daemon=True)
             self.thread.start()
             logger.info(f"Chat Ingestion started (YouTube Scraper: {youtube_url})")
        else:
             self.thread = threading.Thread(target=self._mock_chat_loop, daemon=True)
             self.thread.start()
             logger.info("Chat Ingestion started (Mock Mode)")

    def stop(self):
        self.is_running = False
        # If using scraper, we need to signal it to stop
        # Since scraper runs in an async loop in a thread, clean shutdown is tricky.
        # implementation details of _run_scraper_loop handles it via asyncio.run/loop check
        if self.thread:
            self.thread.join(timeout=1.0)

    def _mock_chat_loop(self):
        """Simulates incoming chat messages for testing"""
        users = ["UserA", "UserB", "UserC", "Gamer123"]
        answers = ["apple", "banana", "cherry", "30", "wrong_answer"]
        
        while self.is_running:
            time.sleep(random.uniform(2.0, 5.0))
            
            user = random.choice(users)
            msg = random.choice(answers)
            
            data = {
                "user": user,
                "message": msg,
                "platform": "youtube",
                "timestamp": time.time()
            }
            
            # Emit to engine
            if self.callback:
                self.callback(data)

    def _run_scraper_loop(self, url):
        """Runs the async scraper in a separate thread"""
        async def run():
            await youtube_scraper.start(url, self.callback)
            while self.is_running:
                await asyncio.sleep(0.5)
            await youtube_scraper.stop()

        try:
            asyncio.run(run())
        except Exception as e:
            logger.error(f"Scraper loop failed: {e}")

# No default instance as it requires a callback
