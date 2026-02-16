import { engine, eventBus, scoreEngine } from '../src/exports.js';
// In a real project, this would be: import { engine, ... } from 'topix99-game-engine';

async function startMyGame() {
    console.log('🚀 Initializing My Custom Game...');

    // 1. Hook into Engine Events
    eventBus.on('round:start', (data) => {
        console.log(`\n🔔 Round ${data.roundNumber} Started!`);
        console.log('   - Waiting for answers (Format: "2IN")');
    });

    eventBus.on('round:end', async (data) => {
        console.log(`\n🛑 Round ${data.roundNumber} Ended!`);

        // Fetch top scores
        const leaderboard = await scoreEngine.getLeaderboard(3);
        console.log('   - 🏆 Current Top 3:', leaderboard);
    });

    eventBus.on('input:answer', (data) => {
        console.log(`   - 📨 Recieved Answer: ${data.answer} from ${data.user}`);
    });

    // 2. Start the Engine
    // This initializes everything: Chat ingestion, Timer, internal loops
    await engine.start();

    console.log('✅ Game Engine Running! Press Ctrl+C to stop.');
}

startMyGame();
