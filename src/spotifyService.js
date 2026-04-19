// src/spotifyService.js — Spotify Embed approach (no API, no Premium needed)
// Users paste Spotify URLs and we embed them directly

class SpotifyService {
  /**
   * Extract a Spotify embed URL from a user-provided link.
   * Supports track, album, playlist, and artist URLs.
   * @param {string} input - A Spotify URL like https://open.spotify.com/track/xxx
   * @returns {{ type: string, id: string, embedUrl: string } | null}
   */
  parseSpotifyUrl(input) {
    const trimmed = input.trim();

    // Match: https://open.spotify.com/track/ID, /album/ID, /playlist/ID, /artist/ID
    const urlMatch = trimmed.match(
      /open\.spotify\.com\/(track|album|playlist|artist)\/([a-zA-Z0-9]+)/
    );
    if (urlMatch) {
      const type = urlMatch[1];
      const id = urlMatch[2];
      return {
        type,
        id,
        embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`,
      };
    }

    // Match: spotify:track:ID, spotify:album:ID, etc.
    const uriMatch = trimmed.match(
      /spotify:(track|album|playlist|artist):([a-zA-Z0-9]+)/
    );
    if (uriMatch) {
      const type = uriMatch[1];
      const id = uriMatch[2];
      return {
        type,
        id,
        embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`,
      };
    }

    return null;
  }

  /** Dispose resources (no-op). */
  dispose() {}
}

module.exports = { SpotifyService };
