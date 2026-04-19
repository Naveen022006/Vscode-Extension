// extension.js — Main entry point for Dev Music Hub VS Code extension
const vscode = require('vscode');
const { WebviewProvider } = require('./src/webviewProvider');
const { SidebarProvider } = require('./src/sidebarProvider');
const { LocalMusicService } = require('./src/localMusicService');
const { SpotifyService } = require('./src/spotifyService');

/** @type {WebviewProvider | undefined} */
let webviewProvider;

/** @type {SidebarProvider | undefined} */
let sidebarProvider;

/** @type {LocalMusicService} */
let localMusicService;

/** @type {SpotifyService} */
let spotifyService;

/**
 * Called when the extension is activated.
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  console.log('Dev Music Hub is now active!');

  // Initialize services
  localMusicService = new LocalMusicService();
  spotifyService = new SpotifyService();

  // ── Sidebar View (appears in Explorer panel) ───────────────────────
  sidebarProvider = new SidebarProvider(context, localMusicService, spotifyService);
  const sidebarRegistration = vscode.window.registerWebviewViewProvider(
    'devMusicHub.sidebarView',
    sidebarProvider
  );

  // ── Command: Open Dev Music Hub ─────────────────────────────────────
  const openCmd = vscode.commands.registerCommand('devMusicHub.open', () => {
    webviewProvider = new WebviewProvider(
      context,
      localMusicService,
      spotifyService
    );
    webviewProvider.show();
  });

  // ── Command: Play Local Music ───────────────────────────────────────
  const playLocalCmd = vscode.commands.registerCommand('devMusicHub.playLocal', async () => {
    if (!webviewProvider) {
      webviewProvider = new WebviewProvider(context, localMusicService, spotifyService);
      webviewProvider.show();
    }
    // Open folder picker, then send tracks to webview
    const files = await localMusicService.pickFolder();
    if (files && files.length > 0) {
      webviewProvider.sendMessage({ command: 'loadLocalTracks', tracks: files });
      webviewProvider.sendMessage({ command: 'switchTab', tab: 'local' });
    }
  });

  // ── Command: Connect Spotify ────────────────────────────────────────
  const connectSpotifyCmd = vscode.commands.registerCommand('devMusicHub.connectSpotify', () => {
    if (!webviewProvider) {
      webviewProvider = new WebviewProvider(context, localMusicService, spotifyService);
      webviewProvider.show();
    }
    webviewProvider.sendMessage({ command: 'switchTab', tab: 'spotify' });
  });

  // ── Command: Play / Pause ───────────────────────────────────────────
  const playPauseCmd = vscode.commands.registerCommand('devMusicHub.playPause', () => {
    if (webviewProvider) {
      webviewProvider.sendMessage({ command: 'togglePlayPause' });
    }
  });

  // ── Command: Next Track ─────────────────────────────────────────────
  const nextCmd = vscode.commands.registerCommand('devMusicHub.next', () => {
    if (webviewProvider) {
      webviewProvider.sendMessage({ command: 'nextTrack' });
    }
  });

  // ── Command: Previous Track ─────────────────────────────────────────
  const prevCmd = vscode.commands.registerCommand('devMusicHub.previous', () => {
    if (webviewProvider) {
      webviewProvider.sendMessage({ command: 'prevTrack' });
    }
  });

  context.subscriptions.push(
    sidebarRegistration,
    openCmd,
    playLocalCmd,
    connectSpotifyCmd,
    playPauseCmd,
    nextCmd,
    prevCmd
  );
}

/** Called when the extension is deactivated. */
function deactivate() {
  if (spotifyService) {
    spotifyService.dispose();
  }
}

module.exports = { activate, deactivate };
