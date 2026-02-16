import os
from dotenv import load_dotenv

# Load .env file
load_dotenv()

class Config:
    def __init__(self):
        self.env = os.getenv('APP_ENV', 'development') # development, test, production
        
        self.port = int(os.getenv('PORT', 19999))
        
        # Redis Configuration
        self.redis_host = os.getenv('REDIS_HOST', 'localhost')
        self.redis_port = int(os.getenv('REDIS_PORT', 6379))
        self.redis_db = int(os.getenv('REDIS_DB', 0))
        # Default to Mock Redis for development/tests unless explicitly disabled
        self.use_mock_redis = os.getenv('USE_MOCK_REDIS', 'true').lower() == 'true'

        # API Configuration
        self.topix_api_token = os.getenv('TOPIX_API_TOKEN', 'eghGjpy28dLEDDrNx38EnGDjsg6SA4f8')
        
        # Stream Configuration
        # Targets: 'localhost', 'youtube-real', 'youtube-test', 'custom'
        self.stream_target = os.getenv('STREAM_TARGET', 'localhost')
        self.rtmp_url = os.getenv('RTMP_URL')

    @property
    def is_production(self):
        return self.env == 'production'

    @property
    def is_test(self):
        return self.env == 'test'

    @property
    def is_development(self):
        return self.env == 'development'

config = Config()
