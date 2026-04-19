// src/sidebarProvider.js — Provides the webview for the Explorer sidebar panel
const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

class SidebarProvider {
  /**
   * @param {vscode.ExtensionContext} context
   * @param {import('./localMusicService').LocalMusicService} localMusicService
   * @param {import('./spotifyService').SpotifyService} spotifyService
   */
  constructor(context, localMusicService, spotifyService) {
    this.context = context;
    this.localMusicService = localMusicService;
    this.spotifyService = spotifyService;
    /** @type {vscode.WebviewView | undefined} */
    this._view = undefined;
  }

  /**
   * Called by VS Code when the sidebar view becomes visible.
   * @param {vscode.WebviewView} webviewView
   */
  resolveWebviewView(webviewView) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.file(path.join(this.context.extensionPath, 'webview')),
        vscode.Uri.file('/'),
      ],
    };

    webviewView.webview.html = this._getHtml(webviewView.webview);

    // Handle messages from the sidebar webview
    webviewView.webview.onDidReceiveMessage(async (msg) => {
      switch (msg.command) {
        case 'pickFolder': {
          const files = await this.localMusicService.pickFolder();
          if (files && files.length > 0) {
            const tracks = files.map((f) => ({
              ...f,
              uri: webviewView.webview.asWebviewUri(vscode.Uri.file(f.path)).toString(),
            }));
            this.sendMessage({ command: 'loadLocalTracks', tracks });
          }
          break;
        }
      }
    });
  }

  /**
   * Send a message to the sidebar webview.
   * @param {object} message
   */
  sendMessage(message) {
    if (this._view) {
      this._view.webview.postMessage(message);
    }
  }

  /**
   * Build the HTML for the sidebar webview.
   * @param {vscode.Webview} webview
   * @returns {string}
   */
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

module.exports = { SidebarProvider };
