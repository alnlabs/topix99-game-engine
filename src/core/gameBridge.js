import { io } from 'socket.io-client';
import logger from '../utils/logger.js';
import eventBus from './eventBus.js';

class GameBridge {
    constructor() {
        this.socket = null;
        this.serverUrl = null;
    }

    connect() {
        this.serverUrl = process.env.GAME_SERVER_URL || 'http://localhost:3000';
        logger.info({ url: this.serverUrl }, 'Connecting to Game Server...');

        this.socket = io(this.serverUrl, {
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
        });

        this.socket.on('connect', () => {
            logger.info('Connected to Game Server');
            eventBus.emit('server:connected');
        });

        this.socket.on('disconnect', () => {
            logger.warn('Disconnected from Game Server');
            eventBus.emit('server:disconnected');
        });

        this.socket.on('connect_error', (err) => {
            logger.error({ err: err.message }, 'Game Server Connection Error');
        });

        // --- Incoming Server Events (State Sync) ---

        // Server starts a round -> Update Visuals
        this.socket.on('round:start', (payload) => {
            logger.info({ payload }, 'Received round:start from Server');
            eventBus.emit('round:start', payload);
        });

        // Server ends a round -> Update Visuals (Show Leaderboard)
        this.socket.on('round:end', (payload) => {
            logger.info('Received round:end from Server');
            eventBus.emit('round:end', payload);
        });

        // Server updates leaderboard data
        this.socket.on('leaderboard:update', (payload) => {
            // payload: { leaderboard: [...] }
            eventBus.emit('leaderboard:update', payload.leaderboard);
        });

        // Server sends a tick (e.g. sync timer)
        this.socket.on('timer:tick', (payload) => {
            eventBus.emit('timer:tick', payload);
        });
    }

    // --- Outgoing Events (Input) ---

    sendChat(message) {
        if (this.socket && this.socket.connected) {
            this.socket.emit('chat:message', message);
        }
    }
}

const gameBridge = new GameBridge();
export default gameBridge;
