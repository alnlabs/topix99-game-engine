import time
import logging
import threading

logger = logging.getLogger(__name__)

ROUND_DURATION = 15
INTERMISSION_DURATION = 5

class RoundManager:
    def __init__(self, engine):
        self.engine = engine
        self.round_number = 0
        self.state = "IDLE" # IDLE, ROUND_ACTIVE, INTERMISSION
        self.timer = None
        
    def start_session(self):
        logger.info("Starting game session")
        self.round_number = 0
        self.start_round()
        
    def start_round(self, payload=None):
        if self.state == "ROUND_ACTIVE":
            logger.warning("Cannot start round: Round already active")
            return

        self.state = "ROUND_ACTIVE"
        self.round_number += 1
        
        logger.info(f"Starting round {self.round_number}")
        
        # In a real event system, we would emit 'round:start' here
        
        self.start_timer(ROUND_DURATION, self.end_round)
        
    def end_round(self):
        self.state = "INTERMISSION"
        logger.info(f"Round {self.round_number} ended")
        
        # Emit 'round:end'
        
        self.start_timer(INTERMISSION_DURATION, self.start_round)
        
    def start_timer(self, duration, callback):
        if self.timer:
            self.timer.cancel()
            
        self.timer_start = time.time()
        self.timer_duration = duration
        self.timer = threading.Timer(duration, callback)
        self.timer.start()

    @property
    def time_remaining(self):
        if not self.timer or not self.timer.is_alive():
            return 0
        elapsed = time.time() - self.timer_start
        return max(0, int(self.timer_duration - elapsed))
