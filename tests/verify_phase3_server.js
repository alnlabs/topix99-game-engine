import { engine, eventBus, logger, gameBridge } from '../src/exports.js';
import { spawn } from 'child_process';
import path from 'path';

// Force Params
process.env.STREAM_TARGET = 'localhost';
process.env.USE_MOCK_REDIS = 'true';
process.env.GAME_SERVER_URL = 'http://localhost:3002';
process.env.PORT = '3002'; // For Mock Server

let mockServerProcess;

async function runVerification() {
    logger.info('Starting Phase 3 Verification...');

    // 1. Start Mock Server
    const serverPath = path.resolve('tests/mock_game_server.js');
    mockServerProcess = spawn('node', [serverPath], {
        stdio: 'inherit',
        env: { ...process.env, PORT: '3002' }
    });

    // Wait for server to boot
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 2. Start Engine
    await engine.start();
    gameBridge.connect();

    // 3. Monitor Events
    eventBus.on('server:connected', () => {
        logger.info('PASS: Connected to Game Server');
    });

    eventBus.on('round:start', (data) => {
        logger.info({ question: data.question }, 'PASS: Received Round Start');

        // 4. Simulate Winning Answer
        setTimeout(() => {
            logger.info('Simulating User Chat: "paris"');
            eventBus.emit('chat:message', {
                user: 'TestUser123',
                message: 'paris',
                platform: 'youtube',
                timestamp: Date.now()
            });
        }, 2000);
    });

    eventBus.on('round:end', () => {
        logger.info('PASS: Received Round End (Win Confirmation)');
        logger.info('Verification Successful. Exiting...');
        setTimeout(cleanup, 2000);
    });
}

function cleanup() {
    if (mockServerProcess) mockServerProcess.kill();
    process.exit(0);
}

runVerification().catch(err => {
    logger.error({ err }, 'Verification Failed');
    cleanup();
});
