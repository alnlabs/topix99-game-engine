import sys
import os
import time
import logging
import threading
import random

# Add src to path
sys.path.append(os.path.join(os.path.dirname(__file__), '../src'))

from core.engine import engine
from render.renderer import renderer
from stream.streamer import streamer
from utils.api_client import api_client
from utils.redis_client import redis_client
from utils.config import config
from input.chat_ingestion import ChatIngestion

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

FPS = 30
TOPIC_ID = 121

# Game State
puzzles = [
    { 'type': 'scramble', 'q': "Unscramble: LPPAE", 'a': ["apple"], 'hint': "A red fruit" },
    { 'type': 'scramble', 'q': "Unscramble: ANANAB", 'a': ["banana"], 'hint': "A yellow fruit" },
    { 'type': 'scramble', 'q': "Unscramble: YREHCR", 'a': ["cherry"], 'hint': "Small and red" },
    { 'type': 'math', 'q': "Solve: 5 * 5 + 5", 'a': ["30"], 'hint': "Order of operations" }
]
current_puzzle_index = 0
current_puzzle = puzzles[0]

def next_puzzle():
    global current_puzzle_index, current_puzzle
    current_puzzle_index = (current_puzzle_index + 1) % len(puzzles)
    current_puzzle = puzzles[current_puzzle_index]
    
    # Start new round in engine
    engine.round_manager.start_round(payload=current_puzzle)

def on_chat_message(data):
    """Handle incoming chat messages"""
    user = data.get('user')
    msg = data.get('message', '').lower().strip()
    
    logger.info(f"Chat: {user}: {msg}")
    
    # Check answer
    if msg in current_puzzle['a']:
        logger.info(f"PUZZLE SOLVED by {user}!")
        
        # Update Score
        redis_client.add_score(user, 10)
        
        # End Round
        engine.round_manager.end_round()
        
        # Schedule next round
        threading.Timer(5.0, next_puzzle).start()

def game_loop():
    logger.info("Starting game loop")
    
    # Start Chat Ingestion
    chat_ingestion = ChatIngestion(on_chat_message)
    chat_ingestion.start()
    
    # Connect Redis
    redis_client.connect()

    # Initial Puzzle
    next_puzzle()

    while engine.is_running:
        start_time = time.time()
        
        # 1. Update Renderer State
        renderer.update_state(
            timer=engine.round_manager.time_remaining,
            question=current_puzzle.get('q') if engine.round_manager.state == 'ROUND_ACTIVE' else "Next Round Soon..."
        )
        
        # 2. Render Frame
        frame_data = renderer.render_frame() 
        
        # 3. Stream Frame
        streamer.push_frame(frame_data)
        
        # Cap FPS
        elapsed = time.time() - start_time
        sleep_time = max(0, (1.0 / FPS) - elapsed)
        time.sleep(sleep_time)

    chat_ingestion.stop()

def main():
    # Load config (handled by import)
    # 1. Fetch Stream Config
    try:
        config_data = api_client.get_stream_config(TOPIC_ID)
        if config_data and config_data.get('rtmpUrl'):
            rtmp_url = config_data['rtmpUrl']
            logger.info(f"Configured Stream Target: {rtmp_url}")
            streamer.rtmp_url = rtmp_url
            
            # Auto-configure YouTube Scraper if URL is present
            youtube_url = config_data.get('youtubeUrl')
            if youtube_url:
                logger.info(f"Configured YouTube Chat Scraper: {youtube_url}")
                os.environ['YOUTUBE_VIDEO_URL'] = youtube_url
                os.environ['USE_YOUTUBE_SCRAPER'] = 'true'
            else:
                logger.warning("No YouTube URL found in config. Scraper might default to mock or env.")

            streamer.start()
        elif config.rtmp_url:
            logger.info(f"Using Manual Stream Target from Env: {config.rtmp_url}")
            streamer.rtmp_url = config.rtmp_url
            streamer.start()
        else:
            logger.warning("No stream config found. Streaming disabled (or use fallback).")
    except Exception as e:
        logger.error(f"Failed to fetch config: {e}")
        if config.rtmp_url:
             logger.info(f"Fallback to Env Stream Target: {config.rtmp_url}")
             streamer.rtmp_url = config.rtmp_url
             streamer.start()

    # 2. Start Engine
    engine.start()
    
    # 3. Run Loop
    try:
        game_loop()
    except KeyboardInterrupt:
        logger.info("Stopping...")
    finally:
        engine.stop()
        if streamer.pipeline:
             streamer.stop()

if __name__ == "__main__":
    main()
