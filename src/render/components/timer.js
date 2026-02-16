import * as PIXI from 'pixi.js';

export default class TimerComponent extends PIXI.Container {
    constructor() {
        super();
        this.timeLeft = 0;
        this.init();
    }

    init() {
        this.style = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 80,
            fill: '#ffffff',
            stroke: { color: '#000000', width: 5 },
            dropShadow: true,
            dropShadowColor: '#000000',
            dropShadowBlur: 4,
            dropShadowAngle: Math.PI / 6,
            dropShadowDistance: 6,
        });

        this.text = new PIXI.Text({ text: '00', style: this.style });
        this.text.anchor.set(0.5);
        this.addChild(this.text);
    }

    updateTime(seconds) {
        this.timeLeft = seconds;
        this.text.text = seconds.toString();

        // Color change urgency
        if (seconds <= 5) {
            this.text.style.fill = '#ff3300';
        } else {
            this.text.style.fill = '#ffffff';
        }
    }
}
