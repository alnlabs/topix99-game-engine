import redis from '../state/redisClient.js';
import logger from '../utils/logger.js';
import config from '../utils/config.js';

class ScoreEngine {
    constructor() {
        this.leaderboardKey = `topix99:leaderboard:${config.env}`;
    }

    async addScore(userId, username, points) {
        if (!userId || !points) return;

        try {
            // ZINCRBY: Increment the score of member in the sorted set stored at key by increment.
            const newScore = await redis.zincrby(this.leaderboardKey, points, userId);

            // Store username mapping if needed, or assume userId is username
            // For now, let's store a hash for user details if we want rich display
            // await redis.hset(`topix99:users:${config.env}`, userId, username);

            logger.debug({ userId, points, newScore }, 'Score updated');
            return newScore;
        } catch (err) {
            logger.error({ err, userId }, 'Failed to update score');
            throw err;
        }
    }

    async getLeaderboard(topN = 10) {
        try {
            // ZREVRANGE: Return the specified range of elements in the sorted set stored at key.
            // The elements are considered to be ordered from the highest to the lowest score.
            // WITHSCORES: return the score of the elements together with the element.
            const result = await redis.zrevrange(this.leaderboardKey, 0, topN - 1, 'WITHSCORES');

            // Result is [user1, score1, user2, score2, ...]
            const leaderboard = [];
            for (let i = 0; i < result.length; i += 2) {
                leaderboard.push({
                    user: result[i],
                    score: parseInt(result[i + 1], 10)
                });
            }
            return leaderboard;
        } catch (err) {
            logger.error({ err }, 'Failed to fetch leaderboard');
            return [];
        }
    }

    async resetLeaderboard() {
        try {
            await redis.del(this.leaderboardKey);
            logger.warn('Leaderboard reset');
        } catch (err) {
            logger.error({ err }, 'Failed to reset leaderboard');
        }
    }
}

const scoreEngine = new ScoreEngine();
export default scoreEngine;
