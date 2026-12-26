/* =========================================================================
   Continuous background music controller (shared across all pages)
   Song: Zara Zara – Rehnaa Hai Terre Dil Mein (Instrumental)
   File:  assets/sounds/zara-zara-instrumental.mp3

   Strategy: full-page navigation reloads the document, so a single <audio>
   cannot physically persist. This controller therefore:
     - keeps ONE audio instance per page load,
     - stores the exact playback position + playing/muted/volume state in
       localStorage (survives navigation & refresh in the same browser),
     - restores and resumes from that position on the next page,
     - never restarts from 0 if it was already playing.

   Autoplay rules: browsers block audio until a user gesture. The controller
   starts/resumes on the first user interaction and on the index "Unlock".
   ========================================================================= */
(function () {
  if (window.BirthdayMusic) return; // single instance guard

  const TRACK = "assets/sounds/zara-zara-instrumental.mp3";
  const DEFAULT_VOLUME = 0.15;          // 15%
  const STORAGE_KEY = "hbw_music_v1";

  const el = new Audio();
  el.src = TRACK;
  el.loop = true;                        // infinite loop: restarts from the beginning at the end
  el.preload = "metadata";
  el.volume = DEFAULT_VOLUME;

  const store = {
    read() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
      catch (e) { return {}; }
    },
    write(state) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }
  };

  let started = false;         // has the user ever started it (this browser)
  let muted = false;
  let volume = DEFAULT_VOLUME;
  let savedPosition = 0;
  let wasPlaying = false;
  let ready = false;           // metadata loaded
  let pendingResume = false;   // autoplay blocked, resume on next gesture
  let btn = null;
  let lastSave = 0;

  function applyState() {
    try {
      const s = store.read() || {};
      if (typeof s.volume === "number") volume = Math.min(1, Math.max(0, s.volume));
      if (typeof s.muted === "boolean") muted = s.muted;
      if (typeof s.position === "number") savedPosition = s.position;
      wasPlaying = !!s.wasPlaying;
    } catch (e) {}
    el.volume = volume;
    el.muted = muted;
  }

  function save() {
    const pos = isFinite(el.currentTime) ? el.currentTime : savedPosition;
    store.write({
      position: pos,
      wasPlaying: !el.paused && !el.ended,
      muted: muted,
      volume: volume
    });
  }

  function setIcon() {
    if (!btn) return;
    btn.textContent = muted ? "🔇" : "♪";
    btn.setAttribute("aria-label", muted ? "Unmute music" : "Mute music");
    btn.setAttribute("aria-pressed", muted ? "false" : "true");
    btn.classList.toggle("is-muted", muted);
    // subtle pulse when playing
    const playing = !el.paused && !el.ended && !muted;
    btn.classList.toggle("is-playing", playing);
  }

  function buildButton() {
    if (btn) return;
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hbw-music-btn";
    btn.innerHTML = '<span class="hbw-music-icon">♪</span>';
    btn.setAttribute("aria-label", "Mute music");
    btn.setAttribute("aria-pressed", "false");
    btn.title = "Music";
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      await ensureAudio();
      if (el.paused || el.ended) {
        // resume (or start) without resetting position
        try { await el.play(); } catch (err) { pendingResume = true; }
        if (el.paused && el.ended && el.duration) { el.currentTime = savedPosition || 0; }
      } else {
        el.pause();
      }
      save();
      setIcon();
    });
    document.body.appendChild(btn);
    setIcon();
  }

  function ensureAudio() {
    if (el.readyState >= 2) return Promise.resolve();
    return new Promise((resolve) => {
      const onReady = () => { cleanup(); resolve(); };
      const onErr = () => { cleanup(); resolve(); }; // graceful: missing file
      function cleanup() { el.removeEventListener("canplay", onReady); el.removeEventListener("loadeddata", onReady); el.removeEventListener("error", onErr); }
      el.addEventListener("canplay", onReady);
      el.addEventListener("loadeddata", onReady);
      el.addEventListener("error", onErr);
      if (el.readyState >= 2) { cleanup(); resolve(); }
    });
  }

  async function tryPlay() {
    try {
      if (!isFinite(el.currentTime) || el.currentTime === 0) {
        if (savedPosition > 0) el.currentTime = savedPosition;
      }
      await el.play();
      started = true;
      save();
      setIcon();
      return true;
    } catch (err) {
      pendingResume = true; // autoplay blocked; will resume on next gesture
      return false;
    }
  }

  async function start() {
    buildButton();
    applyState();
    await ensureAudio();
    // If it was playing before, resume from saved position; otherwise start from 0.
    if (!started && wasPlaying && savedPosition > 0) {
      el.currentTime = savedPosition;
    }
    const ok = await tryPlay();
    if (!ok) pendingResume = true;
    return ok;
  }

  function resumeOnGesture() {
    if (!pendingResume) return;
    if (muted) { pendingResume = false; return; } // stay muted; don't auto-play
    tryPlay().then((ok) => { if (ok) pendingResume = false; });
  }
  document.addEventListener("pointerdown", resumeOnGesture, { passive: true });
  document.addEventListener("keydown", resumeOnGesture);
  document.addEventListener("touchend", resumeOnGesture, { passive: true });

  // Persist position periodically and on lifecycle events.
  el.addEventListener("timeupdate", () => {
    const now = performance.now();
    if (now - lastSave < 2000) return;
    lastSave = now;
    save();
  });
  el.addEventListener("pause", save);
  el.addEventListener("play", () => { started = true; save(); setIcon(); });
  el.addEventListener("ended", () => { save(); setIcon(); });
  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") save(); });

  // Expose a small API for explicit control (e.g. index unlock).
  window.BirthdayMusic = {
    start,
    toggle: async () => {
      buildButton();
      await ensureAudio();
      if (el.paused || el.ended) {
        const ok = await tryPlay();
        if (!ok) pendingResume = true;
      } else {
        el.pause();
      }
      save(); setIcon();
    },
    // Re-attach the toggle button after a client-side page swap replaces <body>.
    // The Audio object (`el`) lives in this closure and keeps playing across swaps.
    rehydrate() {
      btn = null; // the old button was removed with the previous <body>
      buildButton();
      setIcon();
    },
    mute: (v) => { muted = !!v; el.muted = muted; save(); setIcon(); },
    get muted() { return muted; },
    get playing() { return !el.paused && !el.ended && !muted; },
    get position() { return isFinite(el.currentTime) ? el.currentTime : savedPosition; }
  };

  // Init on DOM ready.
  function init() {
    applyState();
    buildButton();
    setIcon();
    // If it was playing before, attempt to resume immediately (may be blocked; pendingResume handles it).
    if (wasPlaying && savedPosition > 0 && !muted) {
      el.currentTime = savedPosition;
      tryPlay(); // may set pendingResume if blocked
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();