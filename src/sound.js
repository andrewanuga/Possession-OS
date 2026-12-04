'use strict';
// Synthesized cues (FR-15). No audio assets: everything is generated with WebAudio.
// Works as a browser global (window.PossessionSound) and as a Node module for tests.
(function (root) {
  // Which cue to play when the level changes. null = silent.
  function soundFor(from, to, muted) {
    if (muted || from === to) return null;
    if (to < from) return 'chime';
    return to >= 9 ? 'toll' : 'whisper';
  }

  let ctx = null;
  function unlock() {
    if (typeof AudioContext === 'undefined') return;
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, start, dur, type, gain) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
  }

  function whisper() { // soft filtered noise swell
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 1.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
    src.connect(f); f.connect(g); g.connect(ctx.destination); src.start();
  }

  function play(cue) {
    if (typeof AudioContext === 'undefined') return;
    try {
      unlock();
      if (cue === 'whisper') whisper();
      else if (cue === 'toll') { tone(110, 0, 2.2, 'sine', 0.2); tone(165, 0, 1.6, 'triangle', 0.08); }
      else if (cue === 'chime') { tone(784, 0, 0.8, 'sine', 0.1); tone(1175, 0.15, 1.0, 'sine', 0.08); }
    } catch (e) { /* audio is optional */ }
  }

  const api = { soundFor, play, unlock };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PossessionSound = api;
})(typeof window !== 'undefined' ? window : globalThis);
