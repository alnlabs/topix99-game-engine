import { Server } from 'socket.io';
import { createServer } from 'http';

const httpServer = createServer();
const io = new Server(httpServer, {
    cors: { origin: "*" }
});

const PORT = process.env.PORT || 3000;

// Game State
let currentQuestion = null;
let currentAnswers = [];
let scores = {}; // user -> score
let roundActive = false;

const questions = [
    { q: "What is the capital of France?", a: ["paris"] },
    { q: "How many planets in solar system?", a: ["8", "eight"] },
    { q: "Color of the sky?", a: ["blue"] }
];
let qIndex = 0;

function broadcastLeaderboard() {
    // Sort scores
    const leaderboard = Object.entries(scores)
        .map(([user, score]) => ({ user, score }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

    io.emit('leaderboard:update', { leaderboard });
}

function startRound() {
    if (qIndex >= questions.length) {
        console.log('Game Over');
        qIndex = 0; // Loop or Stop
        return;
    }

    const q = questions[qIndex];
    currentQuestion = q.q;
    currentAnswers = q.a;
    roundActive = true;

    console.log(`Starting Round: ${q.q}`);

    io.emit('round:start', {
        question: currentQuestion,
        roundNumber: qIndex + 1
    });

    // Auto-end round after 15s (if no one answers? or strict timer)
    setTimeout(() => {
        if (roundActive) endRound();
    }, 15000);
}

function endRound() {
    roundActive = false;
    console.log('Round Ended');
    io.emit('round:end', {});
    qIndex++;

    // Intermission 5s
    setTimeout(startRound, 5000);
}

io.on('connection', (socket) => {
    console.log('Engine Connected:', socket.id);

    socket.on('chat:message', (msg) => {
        // msg: { user, message, platform, ... }
        console.log(`Chat: [${msg.user}] ${msg.message}`);

        if (roundActive) {
            const text = msg.message.toLowerCase().trim();
            if (currentAnswers.includes(text)) {
                // Correct Answer!
                console.log(`User ${msg.user} answered CORRECTLY!`);

                if (!scores[msg.user]) scores[msg.user] = 0;
                scores[msg.user] += 10;

                broadcastLeaderboard();

                // End round immediately (First correct answer wins logic)
                endRound();
            }
        }
    });
});

httpServer.listen(PORT, () => {
    console.log(`Mock Game Server running on port ${PORT}`);
    // Start first round after 5s
    setTimeout(startRound, 5000);
});
