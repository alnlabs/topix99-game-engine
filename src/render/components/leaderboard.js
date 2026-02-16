import * as PIXI from 'pixi.js';

export default class LeaderboardComponent extends PIXI.Container {
    constructor() {
        super();
        this.entries = [];
        this.init();
    }

    init() {
        // Title
        const titleStyle = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 40,
            fill: '#ffd700',
            stroke: { color: '#000000', width: 4 }
        });

        const title = new PIXI.Text({ text: 'LEADERBOARD', style: titleStyle });
        title.x = 20;
        title.y = 0;
        this.addChild(title);

        this.listContainer = new PIXI.Container();
        this.listContainer.y = 60;
        this.addChild(this.listContainer);
    }

    updateLeaderboard(data) {
        // Data format: [{ user, score, rank }]
        this.listContainer.removeChildren();

        const entryStyle = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 30,
            fill: 'white',
            dropShadow: true,
            dropShadowDistance: 2
        });

        data.forEach((entry, index) => {
            const text = new PIXI.Text({
                text: `#${index + 1} ${entry.user}: ${entry.score}`,
                style: entryStyle
            });
            text.y = index * 40;
            text.x = 20;
            this.listContainer.addChild(text);
        });
    }
}
