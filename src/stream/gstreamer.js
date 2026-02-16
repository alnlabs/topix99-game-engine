import { spawn } from 'child_process';
import logger from '../utils/logger.js';
import config from '../utils/config.js';

class Streamer {
    constructor() {
        this.process = null;
    }

    start() {
        if (this.process) return;

        logger.info({ target: config.streamTarget }, 'Initializing Streamer');

        let rtmpUrl = null;

        // Determine RTMP URL based on target
        if (config.streamTarget === 'youtube-real') {
            rtmpUrl = config.rtmp.real || process.env.RTMP_URL; // Fallback to generic env if specific not set
        } else if (config.streamTarget === 'youtube-test') {
            rtmpUrl = config.rtmp.test || process.env.RTMP_URL;
        } else if (config.streamTarget === 'localhost') {
            // Localhost RTMP (e.g., NGINX RTMP or Node Media Server)
            rtmpUrl = 'rtmp://localhost:1935/live/test';
        } else if (config.streamTarget === 'web-ui') {
            logger.info('Web UI mode: No external RTMP streaming. Hooking up for local preview (TODO: WebSocket/TCP Sink)');
            // For Phase 1, we just won't stream, or utilize fakesink to keep pipeline active
        }

        // Phase 2: Input from Render Engine (Raw Buffer via STDIN)
        // We use fdsrc fd=0 (STDIN) to read raw bytes.
        let args = [
            '-v',
            // Input: Raw RGBA 1280x720 @ 30fps
            'fdsrc', 'fd=0',
            '!', 'videoparse', 'width=1280', 'height=720', 'framerate=30/1', 'format=rgba',
            // Transforms
            '!', 'videoflip', 'method=vertical-flip', // OpenGL is bottom-up, need flip
            '!', 'videoconvert',
            // Encoding
            '!', 'x264enc', 'tune=zerolatency', 'bitrate=2500', 'speed-preset=ultrafast', 'key-int-max=60',
            '!', 'flvmux', 'streamable=true'
        ];

        if (rtmpUrl && (config.streamTarget === 'youtube-real' || config.streamTarget === 'youtube-test')) {
            logger.info({ rtmpUrl: rtmpUrl.replace(/\/[^\/]+$/, '/HIDDEN_KEY') }, 'Streaming to RTMP');
            args.push('!', `rtmpsink`, `location=${rtmpUrl}`);
        } else {
            logger.info('Streaming to fakesink (Web UI / No URL)');
            args.push('!', 'fakesink');
        }

        logger.info({ args: args.join(' ') }, 'Starting GStreamer pipeline');

        this.process = spawn('gst-launch-1.0', args);

        this.process.stdout.on('data', (data) => {
            // logger.debug({ gst: data.toString() }, 'GStreamer stdout');
        });

        this.process.stderr.on('data', (data) => {
            // logger.debug({ gst: data.toString() }, 'GStreamer stderr');
        });

        this.process.on('close', (code) => {
            logger.warn({ code }, 'GStreamer process exited');
            this.process = null;
        });

        this.process.on('error', (err) => {
            logger.error({ err }, 'Failed to spawn GStreamer');
        });
    }

    write(buffer) {
        if (this.process && this.process.stdin.writable) {
            // Handle backpressure if needed, but for now just write
            const flushed = this.process.stdin.write(buffer);
            if (!flushed) {
                // logger.warn('GStreamer input buffer full, dropping frame?'); 
                // In real app, might want to just skip writing or wait 'drain'
            }
        }
    }

    stop() {
        if (this.process) {
            logger.info('Stopping GStreamer pipeline');
            this.process.kill('SIGINT');
            this.process = null;
        }
    }
}

const streamer = new Streamer();
export default streamer;
