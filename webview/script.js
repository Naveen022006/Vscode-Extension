// webview/script.js — Webview-side logic for Dev Music Hub

/** @type {ReturnType<typeof acquireVsCodeApi>} */
const vscode = acquireVsCodeApi();

// ── State ─────────────────────────────────────────────────────────────
const state = {
  localTracks: [],
  localIndex: -1,
  localPlaying: false,
};

// ── DOM references ────────────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);

const audio = $('#audio-player');

// Tabs
const tabs = document.querySelectorAll('.tab');
const localPanel = $('#local-panel');
const spotifyPanel = $('#spotify-panel');

// Local elements
const pickFolderBtn = $('#pick-folder-btn');
const localEmpty = $('#local-empty');
const localPlaylist = $('#local-playlist');
const localNowPlaying = $('#local-now-playing');
const localTrackName = $('#local-track-name');
const localTrackArtist = $('#local-track-artist');
const localPlayBtn = $('#local-play');
const localPrevBtn = $('#local-prev');
const localNextBtn = $('#local-next');
const localProgress = $('#local-progress');
const localTimeCurrent = $('#local-time-current');
const localTimeTotal = $('#local-time-total');

// Spotify elements
const spotifyUrlInput = $('#spotify-url-input');
const spotifyLoadBtn = $('#spotify-load-btn');
const spotifyExamples = $('#spotify-examples');
const spotifyEmbedContainer = $('#spotify-embed-container');
const spotifyEmbed = $('#spotify-embed');

// ══════════════════════════════════════════════════════════════════════
// TAB SWITCHING
// ══════════════════════════════════════════════════════════════════════

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    tabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    localPanel.classList.toggle('active', target === 'local');
    spotifyPanel.classList.toggle('active', target === 'spotify');
  });
});

// ══════════════════════════════════════════════════════════════════════
// LOCAL MUSIC
// ══════════════════════════════════════════════════════════════════════

pickFolderBtn.addEventListener('click', () => {
  vscode.postMessage({ command: 'pickFolder' });
});

function renderLocalPlaylist() {
  if (state.localTracks.length === 0) {
    localEmpty.style.display = '';
    localPlaylist.style.display = 'none';
    return;
  }

  localEmpty.style.display = 'none';
  localPlaylist.style.display = '';

  localPlaylist.innerHTML = state.localTracks
    .map(
      (track, i) => `
    <div class="playlist-item ${i === state.localIndex ? 'active' : ''}" data-index="${i}">
      <span class="item-index">${i + 1}</span>
      <div class="item-info">
        <div class="item-name">${escHtml(track.name)}</div>
        <div class="item-artist">${escHtml(track.artist)}</div>
      </div>
    </div>`
    )
    .join('');

  localPlaylist.querySelectorAll('.playlist-item').forEach((el) => {
    el.addEventListener('click', () => {
      playLocalTrack(parseInt(el.dataset.index, 10));
    });
  });
}

function playLocalTrack(index) {
  if (index < 0 || index >= state.localTracks.length) return;
  state.localIndex = index;
  const track = state.localTracks[index];

  audio.src = track.uri;
  audio.play();
  state.localPlaying = true;

  updateLocalNowPlaying();
  renderLocalPlaylist();
}

function updateLocalNowPlaying() {
  if (state.localIndex < 0) return;
  const track = state.localTracks[state.localIndex];

  localNowPlaying.style.display = '';
  localTrackName.textContent = track.name;
  localTrackArtist.textContent = track.artist;
  localPlayBtn.innerHTML = state.localPlaying ? '&#9646;&#9646;' : '&#9654;';
}

localPlayBtn.addEventListener('click', () => {
  if (state.localIndex < 0) return;
  if (state.localPlaying) {
    audio.pause();
    state.localPlaying = false;
  } else {
    audio.play();
    state.localPlaying = true;
  }
  updateLocalNowPlaying();
});

localPrevBtn.addEventListener('click', () => {
  if (state.localTracks.length === 0) return;
  let idx = state.localIndex - 1;
  if (idx < 0) idx = state.localTracks.length - 1;
  playLocalTrack(idx);
});

localNextBtn.addEventListener('click', () => {
  if (state.localTracks.length === 0) return;
  let idx = state.localIndex + 1;
  if (idx >= state.localTracks.length) idx = 0;
  playLocalTrack(idx);
});

// Scroll on now-playing bar to switch tracks
localNowPlaying.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (state.localTracks.length === 0) return;
  if (e.deltaY > 0) {
    localNextBtn.click();
  } else if (e.deltaY < 0) {
    localPrevBtn.click();
  }
});

audio.addEventListener('ended', () => {
  let idx = state.localIndex + 1;
  if (idx >= state.localTracks.length) idx = 0;
  playLocalTrack(idx);
});

audio.addEventListener('timeupdate', () => {
  if (audio.duration) {
    localProgress.value = (audio.currentTime / audio.duration) * 100;
    localTimeCurrent.textContent = formatTime(audio.currentTime);
    localTimeTotal.textContent = formatTime(audio.duration);
  }
});

localProgress.addEventListener('input', () => {
  if (audio.duration) {
    audio.currentTime = (localProgress.value / 100) * audio.duration;
  }
});

// ══════════════════════════════════════════════════════════════════════
// SPOTIFY EMBED (no API, no Premium needed)
// ══════════════════════════════════════════════════════════════════════

/** Load a Spotify embed from a URL string. */
function loadSpotifyUrl(url) {
  // Parse the URL directly in the webview (no need to call extension)
  const match = url.match(
    /open\.spotify\.com\/(track|album|playlist|artist)\/([a-zA-Z0-9]+)/
  );
  if (match) {
    const type = match[1];
    const id = match[2];
    const height = type === 'track' ? '152' : '352';
    spotifyEmbed.height = height;
    spotifyEmbed.src = `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`;
    spotifyEmbedContainer.style.display = '';
  }
}

// Load button
spotifyLoadBtn.addEventListener('click', () => {
  const url = spotifyUrlInput.value.trim();
  if (url) {
    loadSpotifyUrl(url);
  }
});

// Enter key on input
spotifyUrlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    spotifyLoadBtn.click();
  }
});

// Quick example playlists
spotifyExamples.querySelectorAll('.playlist-item').forEach((el) => {
  el.addEventListener('click', () => {
    const url = el.dataset.url;
    spotifyUrlInput.value = url;
    loadSpotifyUrl(url);
  });
});

// ══════════════════════════════════════════════════════════════════════
// MESSAGE HANDLER
// ══════════════════════════════════════════════════════════════════════

window.addEventListener('message', (event) => {
  const msg = event.data;

  switch (msg.command) {
    case 'loadLocalTracks':
      state.localTracks = msg.tracks;
      state.localIndex = -1;
      renderLocalPlaylist();
      break;

    case 'switchTab': {
      const targetTab = msg.tab;
      tabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === targetTab));
      localPanel.classList.toggle('active', targetTab === 'local');
      spotifyPanel.classList.toggle('active', targetTab === 'spotify');
      break;
    }

    case 'togglePlayPause':
      if (localPanel.classList.contains('active') && state.localIndex >= 0) {
        localPlayBtn.click();
      }
      break;

    case 'nextTrack':
      if (localPanel.classList.contains('active')) localNextBtn.click();
      break;

    case 'prevTrack':
      if (localPanel.classList.contains('active')) localPrevBtn.click();
      break;
  }
});

// ══════════════════════════════════════════════════════════════════════
// UTILITIES
// ══════════════════════════════════════════════════════════════════════

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
