# VECTOR AI Desktop

A Windows-first Electron desktop assistant with a React/Vite HUD, Gemini 2.5 Flash tool calling, local persistent memory, and a deliberately narrow desktop-action allowlist.

## Requirements

- Windows 10/11
- Node.js 20 or newer and npm
- A Google Gemini API key

## Setup

1. Copy `.env.example` to `.env` and add your key as `GEMINI_API_KEY=...`.
2. Install dependencies and start the desktop app:

   ```powershell
   npm install
   npm run dev
   ```

   The Electron main process loads `.env` locally. The file is git-ignored and the key is never exposed to the renderer.
3. Build the renderer with `npm run build`; run the packaged app entry with `npm start` after building.

## Security and data

- The renderer has no Node integration. `electron/preload.js` exposes only narrow IPC methods via `contextBridge`.
- Gemini requests and tool execution run in the Electron main process. No arbitrary shell command tool exists.
- `open_app` accepts only `vscode`, `chrome`, `notepad`, `calculator`, `terminal`, and `explorer`; each is launched as a fixed executable with `execFile`, never through a shell.
- `open_url` accepts HTTPS only and rejects embedded credentials.
- Clipboard reading is available to the assistant as a tool and should only be requested when you intend to share clipboard text with Gemini.
- Memory and conversation history are stored under Electron's `userData` directory as `memory.json` and `chat_history.json`. They are local files and are not encrypted.

## Notes

- Speech recognition depends on Web Speech API support provided by the system's Chromium build and may require network access. Text input remains available if speech recognition is unavailable.
- Basic CPU, memory, and uptime metrics come from Node's `os` module. Battery telemetry is not available from Node core and is reported as unavailable.
- Gemini usage is subject to Google's API pricing and terms. Without `GEMINI_API_KEY`, the app opens normally and reports a clear configuration error when a message is sent.
