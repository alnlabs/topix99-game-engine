import redis
import logging
import time
from .config import config

logger = logging.getLogger(__name__)

class RedisMock:
    def __init__(self):
        self.data = {} # Key -> SortedSet (Dict[Member, Score])

    def zadd(self, key, mapping):
        if key not in self.data:
            self.data[key] = {}
        
        for member, score in mapping.items():
            self.data[key][str(member)] = float(score)
            
        return len(mapping)

    def zincrby(self, key, amount, member):
        if key not in self.data:
            self.data[key] = {}
            
        current = self.data[key].get(str(member), 0.0)
        new_score = current + float(amount)
        self.data[key][str(member)] = new_score
        return new_score

    def zrevrange(self, key, start, end, withscores=False):
        if key not in self.data:
            return []
            
        # Sort by score desc
        sorted_items = sorted(self.data[key].items(), key=lambda item: item[1], reverse=True)
        
        # Slice
        # Redis end is inclusive, Python slice end is exclusive
        end_idx = None if end == -1 else end + 1
        sliced = sorted_items[start:end_idx]
        
        if withscores:
            return sliced
        return [item[0] for item in sliced]

class RedisClient:
    def __init__(self):
        self.client = None
        self.use_mock = config.use_mock_redis

    def connect(self):
        if self.use_mock:
            logger.info("Using In-Memory Redis Mock")
            self.client = RedisMock()
        else:
            host = config.redis_host
            port = config.redis_port
            logger.info(f"Connecting to Redis at {host}:{port}")
            self.client = redis.Redis(host=host, port=port, db=config.redis_db, decode_responses=True)

    def add_score(self, user_id, score):
        if not self.client:
            return
        # Assuming a single leaderboard for now
        self.client.zincrby('leaderboard', score, user_id)
        
    def get_leaderboard(self, limit=10):
        if not self.client:
            return []
        return self.client.zrevrange('leaderboard', 0, limit - 1, withscores=True)

redis_client = RedisClient()
