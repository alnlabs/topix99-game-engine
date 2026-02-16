import requests
import logging
import os

from .config import config

logger = logging.getLogger(__name__)

class TopixApiClient:
    def __init__(self):
        self.base_url = 'https://topix99.com/api/v1'
        self.token = config.topix_api_token

    def get_stream_config(self, topic_id):
        if not self.token:
            logger.error('TOPIX_API_TOKEN is missing. Cannot fetch stream config.')
            raise ValueError('Missing TOPIX_API_TOKEN')

        url = f"{self.base_url}/topics/{topic_id}/streams"
        logger.info(f"Fetching stream config from Topix API: {url}")

        try:
            response = requests.get(
                url,
                headers={
                    'Authorization': f"Bearer {self.token}",
                    'Content-Type': 'application/json'
                },
                timeout=10
            )
            
            response.raise_for_status()
            data = response.json()
            logger.info("Received Stream Config from API")
            
            # Extract stream info
            streams = data.get('data', [])
            if not streams:
                logger.warning(f"No active stream found for topic {topic_id}")
                return None
                
            stream = streams[0]
            extra = stream.get('extra', {})
            
            # Use full streamUrl if available, else construct from rtmpServer + streamKey
            full_stream_url = stream.get('streamUrl')
            
            config = {
                'rtmpUrl': full_stream_url or extra.get('rtmpServer'),
                'streamKey': extra.get('streamKey'),
                'youtubeUrl': extra.get('broadcastUrl') or extra.get('youtubeUrl') or stream.get('youtubeUrl')
            }
            
            logger.info(f"Parsed Stream Config: {config['rtmpUrl']}, YouTube: {config.get('youtubeUrl')}")
            return config

        except Exception as e:
            logger.error(f"Failed to fetch stream config: {e}")
            raise

api_client = TopixApiClient()
