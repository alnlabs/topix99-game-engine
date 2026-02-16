import time
import logging
import threading
from .round_manager import RoundManager

logger = logging.getLogger(__name__)

class Engine:
    def __init__(self):
        self.is_running = False
        self.round_manager = RoundManager(self)
        self.subsystems = []
        
    def start(self):
        if self.is_running:
            return
        self.is_running = True
        logger.info("Python Engine starting...")
        
        # Start subsystems
        self.round_manager.start_session()
        
        logger.info("Python Engine started")

    def stop(self):
        self.is_running = False
        logger.info("Python Engine stopped")

engine = Engine()
