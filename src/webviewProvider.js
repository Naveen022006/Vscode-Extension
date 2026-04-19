// src/webviewProvider.js — Creates and manages the webview panel for the music player UI
const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

class WebviewProvider {
  /**
   * @param {vscode.ExtensionContext} context
   * @param {import('./localMusicService').LocalMusicService} localMusicService
   * @param {import('./spotifyService').SpotifyService} spotifyService
   */
  constructor(context, localMusicService, spotifyService) {
    this.context = context;
    this.localMusicService = localMusicService;
    this.spotifyService = spotifyService;
    /** @type {vscode.WebviewPanel | undefined} */
    this.panel = undefined;
  }

  /** Show the webview panel (or reveal it if already open). */
  show() {
    if (this.panel) {
      this.panel.reveal(vscode.ViewColumn.One);
      return;
    }

    this.panel = vscode.window.createWebviewPanel(
      'devMusicHub',
      'Dev Music Hub',
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [
          vscode.Uri.file(path.join(this.context.extensionPath, 'webview')),
          vscode.Uri.file('/'),
        ],
      }
    );

    this.panel.webview.html = this._getHtml(this.panel.webview);

    this.panel.webview.onDidReceiveMessage(
      (msg) => this._handleMessage(msg),
      undefined,
      this.context.subscriptions
    );

    this.panel.onDidDispose(() => {
      this.panel = undefined;
    });
  }

  /**
   * Send a message to the webview.
   * @param {object} message
   */
  sendMessage(message) {
    if (this.panel) {
      this.panel.webview.postMessage(message);
    }
  }

  // ── Message handling ────────────────────────────────────────────────

  async _handleMessage(msg) {
    switch (msg.command) {
      // ── Local music ──────────────────────────────────────────────
      case 'pickFolder': {
        const files = await this.localMusicService.pickFolder();
        if (files && files.length > 0) {
          const tracks = files.map((f) => ({
            ...f,
            uri: this.panel.webview.asWebviewUri(vscode.Uri.file(f.path)).toString(),
          }));
          this.sendMessage({ command: 'loadLocalTracks', tracks });
        }
        break;
      }

      // ── Spotify embed ────────────────────────────────────────────
      case 'spotifyParse': {
        const result = this.spotifyService.parseSpotifyUrl(msg.url);
        if (result) {
          this.sendMessage({ command: 'spotifyEmbed', ...result });
        } else {
          vscode.window.showWarningMessage(
            'Invalid Spotify URL. Paste a link like: https://open.spotify.com/track/...'
          );
        }
        break;
      }
    }
  }

  // ── HTML generation ─────────────────────────────────────────────────

  _getHtml(webview) {
    const webviewDir = path.join(this.context.extensionPath, 'webview');
    const cssPath = webview.asWebviewUri(vscode.Uri.file(path.join(webviewDir, 'style.css')));
    const jsPath = webview.asWebviewUri(vscode.Uri.file(path.join(webviewDir, 'script.js')));

    const htmlPath = path.join(webviewDir, 'index.html');
    let html = fs.readFileSync(htmlPath, 'utf-8');

    html = html.replace('{{cssUri}}', cssPath.toString());
    html = html.replace('{{jsUri}}', jsPath.toString());

    return html;
  }
}

module.exports = { WebviewProvider };
