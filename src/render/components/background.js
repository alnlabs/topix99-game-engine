import * as PIXI from 'pixi.js';

export default class Background extends PIXI.Container {
    constructor(width, height) {
        super();
        this.width = width;
        this.height = height;
        this.init();
    }

    init() {
        // Simple Gradient or Solid Color
        const bg = new PIXI.Graphics();

        // Deep purple/blue gradient simulation (rects)
        bg.rect(0, 0, this.width, this.height)
            .fill({ color: 0x1a1a2e }); // Dark Blue Base

        // Add some "tech" overlay lines
        bg.moveTo(0, 100).lineTo(this.width, 100).stroke({ width: 2, color: 0x16213e });
        bg.moveTo(0, this.height - 100).lineTo(this.width, this.height - 100).stroke({ width: 2, color: 0x16213e });

        this.addChild(bg);
    }
}
