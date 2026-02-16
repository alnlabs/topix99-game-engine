import sys
import os
import time
import logging
import threading

# Add src to path so we can import the engine modules
sys.path.append(os.path.join(os.path.dirname(__file__), '../src'))

from core.engine import engine
from render.renderer import renderer
from stream.streamer import streamer
from input.chat_ingestion import ChatIngestion

# Configure logging to see what's happening
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("SimpleGame")

# Configuration
FPS = 30
RTMP_URL = os.getenv("RTMP_URL", "rtmp://localhost/live/test") # Fallback to localhost if not set

# Game Logic: A simple guessing game
secret_word = "python"
game_over = False

def on_chat_message(data):
    """Callback for when a chat message is received"""
    global game_over
    user = data.get('user')
    msg = data.get('message', '').lower().strip()
    
    logger.info(f"Received chat from {user}: {msg}")
    
    if msg == secret_word and not game_over:
        logger.info(f"Winner! {user} guessed the word.")
        renderer.update_state(question=f"WINNER: {user}!")
        game_over = True
        
        # Reset game after 5 seconds
        def reset():
            global game_over
            game_over = False
            renderer.update_state(question="Guess the word: p_t_on")
        threading.Timer(5.0, reset).start()

def game_loop():
    logger.info("Starting Simple Game Loop...")
    
    # 1. Start Chat Ingestion
    # This will listen for YouTube chat (if configured) or generate mock messages
    chat_ingestion = ChatIngestion(on_chat_message)
    chat_ingestion.start()
    
    # 2. Setup Renderer
    renderer.update_state(question="Guess the word: p_t_on")
    
    # 3. Start Streaming
    streamer.rtmp_url = RTMP_URL
    streamer.start()

    # 4. Main Loop
    while engine.is_running:
        start_time = time.time()
        
        # Update Timer visual
        renderer.update_state(timer=int(time.time() % 100))
        
        # Render the frame
        frame_data = renderer.render_frame() 
        
        # Push frame to GStreamer pipeline
        streamer.push_frame(frame_data)
        
        # Cap FPS
        elapsed = time.time() - start_time
        sleep_time = max(0, (1.0 / FPS) - elapsed)
        time.sleep(sleep_time)

    # Cleanup
    chat_ingestion.stop()
    streamer.stop()

def main():
    try:
        engine.start() # Initialize engine subsystems
        game_loop()
    except KeyboardInterrupt:
        logger.info("Stopping game...")
    finally:
        engine.stop()

if __name__ == "__main__":
    main()
