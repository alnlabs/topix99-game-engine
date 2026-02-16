import logger from './logger.js';
import config from './config.js';

class TopixApiClient {
    constructor() {
        this.baseUrl = 'https://topix99.com/api/v1';
        this.token = process.env.TOPIX_API_TOKEN;
    }

    async getStreamConfig(topicId) {
        if (!this.token) {
            logger.error('TOPIX_API_TOKEN is missing. Cannot fetch stream config.');
            throw new Error('Missing TOPIX_API_TOKEN');
        }

        try {
            const url = `${this.baseUrl}/topics/${topicId}/streams`;
            logger.info({ url }, 'Fetching stream config from Topix API');

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`API Request failed: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            // Expecting data.data[0] to have rtmpUrl and streamKey based on research
            // If array is empty, maybe create one? usage implies fetching existing for now.

            const stream = data.data?.[0];

            if (!stream) {
                logger.warn({ topicId }, 'No active stream found for topic');
                return null;
            }

            return {
                rtmpUrl: stream.rtmpUrl,
                streamKey: stream.streamKey
            };

        } catch (err) {
            logger.error({ err, topicId }, 'Failed to fetch stream config');
            throw err;
        }
    }
}

const topixApiClient = new TopixApiClient();
export default topixApiClient;
