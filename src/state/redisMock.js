import { EventEmitter } from 'events';
import logger from '../utils/logger.js';

class RedisMock extends EventEmitter {
    constructor() {
        super();
        this.data = new Map();
        this.status = 'ready';
    }

    async zincrby(key, increment, member) {
        // In-memory sorted set simulation (simplified)
        if (!this.data.has(key)) {
            this.data.set(key, new Map());
        }
        const set = this.data.get(key);
        const currentScore = set.get(member) || 0;
        const newScore = currentScore + parseInt(increment, 10);
        set.set(member, newScore);
        return newScore.toString();
    }

    async zrevrange(key, start, stop, withScores) {
        if (!this.data.has(key)) return [];

        const set = this.data.get(key);
        // Convert to array [member, score]
        const entries = Array.from(set.entries());

        // Sort by score desc
        entries.sort((a, b) => b[1] - a[1]);

        // Slice
        const sliced = entries.slice(start, stop === -1 ? undefined : stop + 1);

        const result = [];
        sliced.forEach(([member, score]) => {
            result.push(member);
            if (withScores) {
                result.push(score.toString());
            }
        });

        return result;
    }

    async hset(key, field, value) {
        // Not used yet but good to have
        if (!this.data.has(key)) {
            this.data.set(key, new Map());
        }
        const hash = this.data.get(key);
        if (hash instanceof Map) {
            hash.set(field, value);
        }
        return 1;
    }

    async del(key) {
        this.data.delete(key);
        return 1;
    }

    disconnect() {
        // noop
    }
}

export default RedisMock;
