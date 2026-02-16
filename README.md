\# 🎮 topix99-game-engine
\# Complete Development Blueprint (Phases \+ Tech Stack \+ Requirements \+ Expectations)

## 📦 Library Usage

This engine is designed to be used as a library.

### Installation
```bash
npm install topix99-game-engine
```

### Quick Start
```javascript
import { engine, eventBus } from 'topix99-game-engine';

// Listen for events
eventBus.on('round:start', (data) => console.log('Round Started!', data));

// Start the engine
await engine.start();
```

See [examples/basic_usage.js](examples/basic_usage.js) for a complete example.

\---

\# 🧭 PROJECT VISION

topix99-game-engine is a live interactive broadcasting engine for YouTube-based competitive games.

It includes:

• Shared Core Engine    
• Shared Template System    
• Individual Game Modules    
• GStreamer Streaming Integration    
• Redis-backed State    
• Multi-environment Support    
• Admin Control Panel (Phase 4\)  

Goal:  
Build a scalable, reusable live interactive platform.

\---

---

# 🏗 GLOBAL TECH STACK

## Runtime  
• Node.js (LTS)  
• JavaScript (ES Modules)

## Rendering
• PixiJS (Headless WebGL via `gl` / `canvas`)
• Browser-less Server-Side Rendering (No Puppeteer/Electron for overlay)
• Direct Raw Buffer -> GStreamer Pipe
• Fixed 30 FPS loop

## Streaming  
• Native GStreamer  
• x264 encoding  
• RTMP → YouTube Live

\#\# State  
• Redis  
• ioredis client  
• Sorted Sets for leaderboard

\#\# Chat  
• YouTube Live Chat API  
• Rate limiting \+ Anti-spam

\#\# Logging  
• Pino  
• Structured logs

\#\# Process Manager  
• PM2 (production)  
• Nodemon (local)

\#\# Admin Panel (P4)  
Backend:  
• Node.js \+ Express/Fastify

Frontend:  
• Next.js  
• TailwindCSS

\---

\# 🌍 ENVIRONMENT STRUCTURE

Production:  
• Redis DB 0  
• Real stream key  
• Strict anti-spam  
• GStreamer enabled  
• PM2 cluster mode

Staging:  
• Redis DB 1  
• Test stream key  
• Debug logs enabled  
• GStreamer enabled

Local:  
• Redis DB 2 or in-memory  
• No GStreamer  
• Mock chat  
• Dev mode enabled

Environment must be isolated.  
No cross-database reads allowed.

\---

\# 🟢 PHASE 1 — Core Development (P1)

\#\# Objective  
Build shared engine foundation.

\#\# Scope

• Round lifecycle manager  
• Timer system  
• Event bus  
• Answer parser (2IN / IN2 only)  
• Strict validation engine  
• Score engine  
• Redis integration  
• Chat ingestion  
• Anti-spam \+ rate limiting  
• GStreamer basic pipeline  
• Logging  
• Health monitoring  
• Environment guard system

\#\# Requirements

• Must run without UI polish  
• Must validate input strictly (no spaces)  
• Must isolate environments  
• Must handle crash recovery  
• Must reconnect stream automatically

\#\# Deliverable

Engine can:  
• Start a session  
• Accept answers  
• Validate format  
• Update leaderboard  
• Stream minimal overlay

Expectation:  
Stable base ready for visual layer.

\---

\# 🟡 PHASE 2 — Template Development (P2)

\#\# Objective  
Build shared overlay & visual system.

\#\# Scope

• Overlay layout system  
• Leaderboard UI  
• Recent winners display  
• Instruction panel (always visible)  
• Timer bar  
• Basic animations  
• Theme configuration  
• Template JSON structure

\#\# Requirements

• UI must be template-driven  
• UI must read-only from engine state  
• No game logic inside templates  
• 30 FPS stable rendering

\#\# Deliverable

Engine \+ Template can:  
• Display leaderboard live  
• Show winners  
• Show instructions  
• Render visual events

Expectation:  
Reusable visual system across all games.

\---

\# 🔵 PHASE 3 — First Game (World Map Match) (P3)

\#\# Objective  
Implement first complete game.

\#\# Scope

• Country data source  
• Item-to-country mapping  
• Round generation logic  
• Country highlight animation  
• Difficulty scaling  
• Game-specific validation  
• Round progression

\#\# Requirements

• Must use core engine only  
• Must not directly access Redis  
• Must follow strict answer parser  
• Must integrate with template UI

\#\# Deliverable

Fully playable live game:  
• Accepts 2IN / IN2  
• Highlights correct country  
• Updates leaderboard  
• Streams to YouTube Live

Expectation:  
Public-ready MVP.

\---

\# 🟣 PHASE 4 — Admin Panel (P4)

\#\# Objective  
Visual control & automation layer.

\#\# Backend Scope

• Stream start/stop  
• Game selector  
• Template selector  
• Scheduler (time-based start/stop)  
• Session duration control  
• Leaderboard reset  
• Logs viewer  
• YouTube metadata management:  
   \- Title  
   \- Description  
   \- Tags  
   \- Keywords  
   \- Thumbnail  
   \- Poster

\#\# Frontend Scope

• Dashboard  
• Game control panel  
• Scheduler UI  
• Logs screen  
• Environment selector  
• YouTube configuration panel

\#\# Requirements

• Authentication required  
• Production safety checks  
• Action logging  
• Stream key protection  
• Confirmation for stop-live

\#\# Deliverable

Fully controllable live broadcasting platform.

Expectation:  
No CLI control needed.  
Visual management only.

\---

\# 🏗 INFRASTRUCTURE REQUIREMENTS

Minimum Production Server:

• 4 CPU cores  
• 8GB RAM recommended  
• Linux (Ubuntu)  
• Stable internet upload (15+ Mbps)

Redis:  
• Dedicated instance preferred

Backup:  
• Automatic restart via PM2  
• Stream auto-reconnect enabled

\---

\# 🔐 SECURITY REQUIREMENTS

• Environment guard at boot  
• Stream key never logged  
• Separate OAuth for prod/staging  
• Admin authentication mandatory  
• Log admin actions

\---

\# 🚀 PERFORMANCE EXPECTATIONS

Target:

• Stable 30 FPS  
• \<150ms internal processing latency  
• Zero leaderboard cross-environment mixing  
• Stream auto recovery \<10 seconds  
• No memory leak after 24h runtime

\---

\# 🧠 PLATFORM MATURITY PATH

After P4, system becomes:

Live Engine  
\+  
Reusable Templates  
\+  
Game Plugin System  
\+  
Admin Control Center  
\+  
Environment Isolation  
\+  
Scalable Architecture

\---

\# 🎯 FINAL EXPECTATION

After completing all 4 phases:

topix99-game-engine becomes a  
Production-grade Live Interactive Broadcasting Platform  
capable of running 24/7 automated competitive games  
with full visual and administrative control.  
