import { engine, eventBus, logger } from '../src/exports.js';

// Force Localhost Streaming for Verification
process.env.STREAM_TARGET = 'localhost';
process.env.USE_MOCK_REDIS = 'true';

const questions = [
    { q: "What is the capital of France?", a: ["Paris"] },
    { q: "What is 2 + 2?", a: ["4", "Four"] },
    { q: "Who wrote Romeo and Juliet?", a: ["Shakespeare"] }
];

let roundCount = 0;

async function runMockGame() {
    logger.info('Starting Mock Game Controller...');

    // 1. Setup Listeners
    eventBus.on('round:end', (data) => {
        logger.info({ round: data.roundNumber }, 'Round Ended. Preparing next round...');

        if (roundCount < questions.length) {
            setTimeout(() => {
                const q = questions[roundCount];
                logger.info({ question: q.q }, 'Starting Next Round from Game Controller');

                // DATA INJECTION: Game -> Engine
                engine.roundManager.startRound({
                    question: q.q,
                    answers: q.a,
                    meta: { category: 'General Knowledge' }
                });

                roundCount++;
            }, 5000); // 5s Intermission
        } else {
            logger.info('All questions finished. Stopping engine.');
            setTimeout(() => process.exit(0), 2000);
        }
    });

    // 2. Start Engine
    await engine.start();

    // 3. Kickoff First Round manually
    logger.info('Kicking off first round...');
    const q1 = questions[0];
    engine.roundManager.startRound({
        question: q1.q,
        answers: q1.a,
        meta: { category: 'Geography' }
    });
    roundCount++;
}

runMockGame();
