import { engine } from '../src/exports.js';
import renderEngine from '../src/render/renderEngine.js';
import logger from '../src/utils/logger.js';
import fs from 'fs';

// Force Mock Redis
process.env.USE_MOCK_REDIS = 'true';
process.env.STREAM_TARGET = 'web-ui';

async function verifyRendering() {
    logger.info('Starting Rendering Verification...');

    try {
        // Init Renderer
        await renderEngine.init();

        // Start Engine (logic)
        await engine.start();

        // Run a few frames manually to check for crashes
        logger.info('Running 30 frames (1 second)...');

        for (let i = 0; i < 30; i++) {
            renderEngine.update(1 / 30);
            const buffer = renderEngine.getBuffer();

            if (!buffer || buffer.length === 0) {
                throw new Error('RenderEngine produced empty buffer!');
            }

            if (i === 15) {
                // Save one frame for inspection (optional)
                // fs.writeFileSync('debug_frame.raw', buffer);
                // logger.info('Saved debug_frame.raw');
            }
        }

        logger.info('PASS: Render Loop successful (30 frames generated)');

        process.exit(0);
    } catch (err) {
        logger.error({ err }, 'Verification Failed');
        process.exit(1);
    }
}

verifyRendering();
