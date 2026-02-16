import engine from '../src/core/engine.js';
import chatIngestion from '../src/input/chatIngestion.js';
import scoreEngine from '../src/core/scoreEngine.js';
import redis from '../src/state/redisClient.js';
import logger from '../src/utils/logger.js';
import roundManager from '../src/core/roundManager.js';

async function verify() {
    try {
        logger.info('Starting verification...');

        // 1. Start Engine
        await engine.start();

        // Wait for round to start
        await new Promise(resolve => setTimeout(resolve, 1000));

        if (roundManager.state !== 'ROUND_ACTIVE') {
            throw new Error('Round did not start');
        }
        logger.info('PASS: Round started');

        // 2. Simulate Input
        logger.info('Simulating input...');
        chatIngestion.processMessage({
            id: 'msg1',
            author: 'TestUser1',
            message: '5IN',
            timestamp: new Date()
        });

        // Wait for processing
        await new Promise(resolve => setTimeout(resolve, 500));

        // 3. Verify Score
        const leaderboard = await scoreEngine.getLeaderboard();
        logger.info({ leaderboard }, 'Leaderboard fetched');

        const userScore = leaderboard.find(l => l.user === 'TestUser1');
        if (userScore && userScore.score === 10) {
            logger.info('PASS: Score updated correctly');
        } else {
            throw new Error('Score not updated');
        }

        // 4. Verify Rate Limiting
        logger.info('Testing Rate Limit...');
        // Spam 5 requests
        for (let i = 0; i < 6; i++) {
            chatIngestion.processMessage({
                id: `spam${i}`,
                author: 'SpamUser',
                message: '5IN',
                timestamp: new Date()
            });
        }

        // Check logs manually for "Rate limited" debug message or check score
        // Expected score: 50 (5 allowed, 6th blocked) if limit is 5.
        // Wait for processing
        await new Promise(resolve => setTimeout(resolve, 500));

        const spamLeaderboard = await scoreEngine.getLeaderboard();
        const spamScore = spamLeaderboard.find(l => l.user === 'SpamUser');
        logger.info({ spamScore }, 'Spam User Score');

        // 5. Clean up
        await scoreEngine.resetLeaderboard();
        engine.stop();
        redis.disconnect();
        logger.info('Verification complete');

    } catch (err) {
        logger.error({ err }, 'Verification failed');
        process.exit(1);
    }
}

verify();
