# Topix99 Game Engine 🎮

A **Headless, Server-Side Rendering (SSR) Game Engine** designed for building interactive live-stream games (YouTube, Twitch).
It handles the heavy lifting: **Rendering** (Cairo), **Streaming** (GStreamer/RTMP), **Input** (Chat), and **State** (Redis).

You just write the **Game Logic**.

> **Note:** This project has been migrated to a pure Python implementation.

## 🚀 How to Use

### Prerequisites
- Python 3.10+
- GStreamer (installed via Homebrew on macOS: `brew install gstreamer gst-plugins-base gst-plugins-good gst-plugins-bad gst-plugins-ugly`)
- PyGObject, PyCairo (installed via pip)

### Setup
1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Ensure GStreamer is installed (macOS):
   ```bash
   brew install gstreamer gst-plugins-base gst-plugins-good gst-plugins-bad gst-plugins-ugly
   ```

### Running the Engine
Use the provided wrapper script to handle environment variables automatically:

```bash
./run_python.sh
```

This will:
- Configure GStreamer paths.
- Start the Game Loop.
- Stream to the configured `RTMP_URL` (set in `run_python.sh` or `.env`).

## 🧩 Architecture

- **Engine (`src/core/engine.py`)**: The main orchestrator. Handles lifecycle and input.
- **Renderer (`src/render/renderer.py`)**: The Visuals. Uses PyCairo to draw frames.
- **Streamer (`src/stream/streamer.py`)**: Handles the GStreamer pipeline.
- **RoundManager**: Manages game state (Active, Idle, Intermission).

## 🎮 How to Create a New Game

Check out `examples/simple_game.py` for a minimal starting point.

To create your own game:

1.  **Import Core Modules**:
    ```python
    from core.engine import engine
    from render.renderer import renderer
    from stream.streamer import streamer
    from input.chat_ingestion import ChatIngestion
    ```

2.  **Define Game Logic**:
    Create your loop and update the `renderer` state. The engine handles the heavy lifting.

3.  **Handle Input**:
    Use `ChatIngestion` with a callback function to process messages.

4.  **Run**:
    Start the components and loop while `engine.is_running`.

**Example:**
```python
# See examples/simple_game.py for full code
def game_loop():
    # ... setup ...
    while engine.is_running:
        # Update Visuals
        renderer.update_state(question="My Game Question")
        
        # Render & Stream
        frame = renderer.render_frame()
        streamer.push_frame(frame)
        
        # ... timing control ...
```

## 🛠 Configuration
Set these Environment Variables in `.env` or before running:

| Variable | Description |
| :--- | :--- |
| `RTMP_URL` | Your YouTube Ingestion URL |
| `TOPIX_TOPIC_ID` | (Optional) Auto-fetch questions from Topix API |
| `TOPIX_API_TOKEN` | (Required for API) |

## 📦 Dependencies
- **System**: `gstreamer`, `ffmpeg` (must be installed on OS)
- **Python**: `PyGObject`, `pycairo`, `requests`, `redis`

## License
MIT
