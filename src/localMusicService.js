// src/localMusicService.js — Handles scanning local folders for .mp3 files
const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

class LocalMusicService {
  constructor() {
    /** @type {string[]} List of discovered .mp3 file paths */
    this.tracks = [];
    /** @type {string | undefined} The folder the user last browsed */
    this.currentFolder = undefined;
  }

  /**
   * Open a folder picker dialog and scan for .mp3 files.
   * Returns an array of track objects ready for the webview.
   */
  async pickFolder() {
    const result = await vscode.window.showOpenDialog({
      canSelectFiles: false,
      canSelectFolders: true,
      canSelectMany: false,
      openLabel: 'Select Music Folder',
    });

    if (!result || result.length === 0) {
      return [];
    }

    const folderPath = result[0].fsPath;
    this.currentFolder = folderPath;
    return this.scanFolder(folderPath);
  }

  /**
   * Recursively scan a folder for .mp3 files.
   * @param {string} folderPath
   * @returns {{ name: string, path: string, artist: string }[]}
   */
  scanFolder(folderPath) {
    this.tracks = [];
    this._scanDir(folderPath);

    return this.tracks.map((filePath) => {
      const fileName = path.basename(filePath, '.mp3');
      // Try to parse "Artist - Title" format, fallback to filename
      const parts = fileName.split(' - ');
      return {
        name: parts.length > 1 ? parts[1].trim() : fileName,
        artist: parts.length > 1 ? parts[0].trim() : 'Unknown Artist',
        path: filePath,
      };
    });
  }

  /**
   * Internal recursive directory scanner.
   * @param {string} dir
   */
  _scanDir(dir) {
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          this._scanDir(fullPath);
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.mp3')) {
          this.tracks.push(fullPath);
        }
      }
    } catch {
      // Skip folders we can't read (permissions, etc.)
    }
  }
}

module.exports = { LocalMusicService };
