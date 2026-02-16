import * as PIXI from 'pixi.js';

export default class QuestionComponent extends PIXI.Container {
    constructor(width) {
        super();
        this.maxWidth = width * 0.8; // 80% of screen width
        this.init();
    }

    init() {
        this.visible = false; // Hidden by default

        // Background Box
        this.bg = new PIXI.Graphics();
        this.addChild(this.bg);

        // Text Style
        this.style = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 48,
            fontWeight: 'bold',
            fill: '#ffffff',
            stroke: { color: '#000000', width: 4 },
            wordWrap: true,
            wordWrapWidth: this.maxWidth - 40,
            align: 'center',
            dropShadow: true,
            dropShadowDistance: 4
        });

        this.text = new PIXI.Text({ text: '', style: this.style });
        this.text.anchor.set(0.5, 0.5);
        this.addChild(this.text);
    }

    show(questionText) {
        this.text.text = questionText;

        // Redraw Background based on text size
        const padding = 30;
        const width = this.text.width + padding * 2;
        const height = this.text.height + padding * 2;

        this.bg.clear();
        this.bg.roundRect(-width / 2, -height / 2, width, height, 20)
            .fill({ color: 0x000000, alpha: 0.7 })
            .stroke({ width: 3, color: 0xffd700 });

        this.visible = true;
    }

    hide() {
        this.visible = false;
    }
}
