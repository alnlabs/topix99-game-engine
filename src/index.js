import engine from './core/engine.js';
import logger from './utils/logger.js';
import config from './utils/config.js';
import healthMonitor from './utils/health.js';
import envGuard from './utils/envGuard.js';
import streamer from './stream/gstreamer.js';
import topixApiClient from './utils/topixApi.js';
import gameBridge from './core/gameBridge.js'; // Phase 3
import eventBus from './utils/eventBus.js';
import renderEngine from './render/renderEngine.js'; // Phase 2

async function main() {
    try {
        logger.info({
            env: config.env,
            streamTarget: config.streamTarget
        }, 'Starting topix99-game-engine');

        // Environment Guard
        envGuard.check();

        // 1. Connect to Game Server (Phase 3)
        gameBridge.connect();

        // Initial health check
        const health = await healthMonitor.check();
        logger.info({ health }, 'Initial health check');

        // Feature: Auto-configure stream if TOPIC_ID is provided
        if (process.env.TOPIX_TOPIC_ID) {
            try {
                const streamConfig = await topixApiClient.getStreamConfig(process.env.TOPIX_TOPIC_ID);
                if (streamConfig && streamConfig.rtmpUrl && streamConfig.streamKey) {
                    // Construct full RTMP URL if key is separate, or just use as is depending on GStreamer expectation
                    // GStreamer usually takes full RTMP URL.
                    // If API returns separate, combine: rtmp://url/app/key
                    // Or just set strict var for our streamer module to use.

                    // For now, let's assume we pass it via env vars to the streamer process or modify streamer to accept args.
                    // Since streamer reads env.RTMP_URL, we can set process.env.RTMP_URL here for this process run.

                    const fullUrl = streamConfig.rtmpUrl.endsWith('/')
                        ? `${streamConfig.rtmpUrl}${streamConfig.streamKey}`
                        : `${streamConfig.rtmpUrl}/${streamConfig.streamKey}`;

                    logger.info('Configuring RTMP URL from Topix API');
                    process.env.RTMP_URL = fullUrl;

                    // If user didn't explicitly set target, default to youtube-real if we got a real key?
                    // Or just ensure we are in a compatible mode.
                    if (config.streamTarget === 'web-ui') {
                        logger.warn('Topix API fetched stream key, but STREAM_TARGET is web-ui. Streaming will NOT go to YouTube.');
                    } else {
                        process.env.ENABLE_STREAMING = 'true';
                    }
                }
            } catch (err) {
                logger.error({ err }, 'Failed to auto-configure stream via Topix API, continuing without stream...');
            }
        }

        await engine.start();

        // Start Streamer
        if (config.env !== 'development' || process.env.ENABLE_STREAMING === 'true') {
            streamer.start();
        } else {
            logger.info('Streaming disabled in development (set ENABLE_STREAMING=true to enable)');
        }

        // Graceful shutdown
        // Graceful shutdown
        process.on('SIGTERM', async () => {
            logger.info('SIGTERM received');
            engine.stop();
            streamer.stop();
            process.exit(0);
        });

        process.on('SIGINT', async () => {
            logger.info('SIGINT received');
            engine.stop();
            streamer.stop();
            process.exit(0);
        });

    } catch (err) {
        logger.fatal({ err }, 'Fatal startup error');
        process.exit(1);
    }
}

main();
