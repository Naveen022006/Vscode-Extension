# Dev Music Hub — VS Code Extension

Play local music and control Spotify directly from VS Code.

## Features

- **Local Music** — Browse a folder, list all `.mp3` files, play them with full controls
- **Spotify** — OAuth login, browse playlists, control playback on your Spotify app
- **Keyboard shortcuts** — `Ctrl+Alt+P` play/pause, `Ctrl+Alt+Right` next, `Ctrl+Alt+Left` previous
- **Dark theme UI** matching VS Code's look and feel

## Project Structure

```
dev-music-hub/
├── package.json              # Extension manifest
├── extension.js              # Main entry point — registers commands
├── .vscode/
│   └── launch.json           # F5 debug configuration
├── src/
│   ├── localMusicService.js  # Scans folders for .mp3 files
│   ├── spotifyService.js     # Spotify Web API + OAuth
│   └── webviewProvider.js    # Creates and manages the webview panel
└── webview/
    ├── index.html            # Player UI markup
    ├── style.css             # Dark-theme styles
    └── script.js             # UI logic & message handling
```

## Setup & Run

### 1. Install dependencies

```bash
cd "d:/music extenstion"
npm install
```

### 2. Run in VS Code (Development)

1. Open this folder in VS Code
2. Press **F5** — this opens a new Extension Development Host window
3. In the new window, press `Ctrl+Shift+P` and run **"Open Dev Music Hub"**

### 3. Local Music

1. Click **Open Folder** in the Local Music tab
2. Select a folder containing `.mp3` files
3. Click any track to play — use the controls at the bottom

### 4. Spotify Setup

To use Spotify features you need a Spotify Developer app:

1. Go to https://developer.spotify.com/dashboard
2. Click **Create App**
3. Set the **Redirect URI** to: `http://localhost:8910/callback`
4. Copy your **Client ID** and **Client Secret**
5. Open `src/spotifyService.js` and replace:
   ```js
   const CLIENT_ID = 'YOUR_SPOTIFY_CLIENT_ID';
   const CLIENT_SECRET = 'YOUR_SPOTIFY_CLIENT_SECRET';
   ```
6. **Important**: Spotify playback control requires **Spotify Premium** and an active Spotify client (desktop app, phone, or web player) running

### 5. Using Spotify

1. Click **Connect Spotify** in the Spotify tab
2. A browser window opens — log in and authorize
3. Your playlists appear — click one to see tracks
4. Click a track to play it on your active Spotify device

## Commands

| Command                  | Shortcut            | Description                   |
|--------------------------|---------------------|-------------------------------|
| Open Dev Music Hub       | —                   | Opens the music player panel  |
| Play Local Music         | —                   | Pick folder & load tracks     |
| Connect Spotify          | —                   | Start Spotify OAuth login     |
| Play / Pause             | `Ctrl+Alt+P`        | Toggle playback               |
| Next Track               | `Ctrl+Alt+Right`    | Skip to next track            |
| Previous Track           | `Ctrl+Alt+Left`     | Go to previous track          |

## Notes

- Local playback uses the HTML5 `<audio>` element inside the webview
- Spotify mode controls your existing Spotify player — it does **not** stream audio directly
- The OAuth token is stored in memory only (not persisted to disk)
- The extension uses a temporary localhost server on port 8910 for the OAuth callback
