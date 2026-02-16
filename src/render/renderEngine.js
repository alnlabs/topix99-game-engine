import './canvasAdapter.js'; // Polyfill DOM/Canvas
import * as PIXI from 'pixi.js';
import logger from '../utils/logger.js';
import Background from './components/background.js';
import TimerComponent from './components/timer.js';
import LeaderboardComponent from './components/leaderboard.js';
import eventBus from '../core/eventBus.js'; // Import event bus to listen for updates

class RenderEngine {
    constructor() {
        this.app = null;
        this.width = 1280;
        this.height = 720;
        this.renderer = null;

        // Components
        this.timer = null;
        this.leaderboard = null;
    }

    async init() {
        logger.info('Initializing Render Engine (Headless PixiJS)...');

        // Create Pixi Application
        this.app = new PIXI.Application();

        await this.app.init({
            width: this.width,
            height: this.height,
            backgroundColor: 0x1099bb, // Will be covered by BG
            preserveDrawingBuffer: true,
            antialias: true,
            autoStart: false,
            sharedTicker: false
        });

        this.renderer = this.app.renderer;

        logger.info({
            rendererType: this.renderer.type,
            hasGl: !!this.renderer.gl
        }, 'PixiJS Application Initialized');

        // Setup basic scene
        this.setupScene();

        // Setup Event Listeners
        this.setupEventListeners();
    }

    setupScene() {
        // 1. Background
        const bg = new Background(this.width, this.height);
        this.app.stage.addChild(bg);

        // 2. Timer (Center Top)
        this.timer = new TimerComponent();
        this.timer.x = this.width / 2;
        this.timer.y = 100;
        this.app.stage.addChild(this.timer);

        // 3. Leaderboard (Left Side)
        this.leaderboard = new LeaderboardComponent();
        this.leaderboard.x = 50;
        this.leaderboard.y = 200;
        this.app.stage.addChild(this.leaderboard);

        // 4. Question Component (Center)
        this.question = new QuestionComponent(this.width);
        this.question.x = this.width / 2;
        this.question.y = this.height / 2;
        this.app.stage.addChild(this.question);

        // 5. Test Graphic (Spinning)
        const graphics = new PIXI.Graphics()
            .rect(0, 0, 50, 50)
            .fill({ color: 0xDE3249 });
        graphics.x = this.width - 100;
        graphics.y = this.height - 100;
        graphics.pivot.set(25, 25);
        this.app.stage.addChild(graphics);
        this.testGraphic = graphics;

        // Initial State
        this.timer.updateTime(0);
        this.leaderboard.updateLeaderboard([
            { user: 'Waiting...', score: 0 }
        ]);
        this.question.hide();
    }

    setupEventListeners() {
        eventBus.on('timer:tick', (data) => {
            if (this.timer) this.timer.updateTime(data.remaining);
        });

        const refreshLeaderboard = async () => {
            try {
                const data = await scoreEngine.getLeaderboard(5); // Top 5
                if (this.leaderboard) this.leaderboard.updateLeaderboard(data);
            } catch (err) {
                logger.error({ err }, 'Failed to update leaderboard visual');
            }
        };

        // Refresh on explicit updates or periodically? 
        // For now, let's refresh on every score update (might be frequent) or just once per 5s?
        // Let's do it on score:update.
        eventBus.on('score:update', refreshLeaderboard);
        eventBus.on('round:end', refreshLeaderboard);
    }

    update(dt) {
        // Rotate the test graphic
        if (this.testGraphic) {
            this.testGraphic.rotation += 0.05;
        }

        // Render the stage
        this.app.render();
    }

    getBuffer() {
        if (this.renderer.gl) {
            // WebGL Path
            const gl = this.renderer.gl;
            const width = this.width;
            const height = this.height;
            const pixels = new Uint8Array(width * height * 4);
            gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
            return Buffer.from(pixels);
        } else {
            // Canvas Path (Fallback)
            // PixiJS v8: app.canvas is the view
            const canvas = this.app.canvas;
            if (canvas && canvas.toBuffer) {
                // node-canvas toBuffer('raw') returns standard raw data (usually BGRA or ARGB on Node)
                // We might need to adjust GStreamer cap if colors are swapped.
                // For now, let's return it and rely on videoconvert or fix later.
                return canvas.toBuffer('raw');
            }

            // Fallback 2: using context
            if (this.renderer.canvasContext) {
                const ctx = this.renderer.canvasContext;
                const imgData = ctx.getImageData(0, 0, this.width, this.height);
                return Buffer.from(imgData.data);
            }

            return Buffer.alloc(0);
        }
    }
}

const renderEngine = new RenderEngine();
export default renderEngine;
