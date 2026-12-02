// Original sound for Nasi Goreng Panik, all synthesized with WebAudio — no audio
// files, no network. Catch blips climb in pitch with the combo, a burnt lump
// buzzes low, and a quiet pentatonic loop simmers underneath. Everything is
// created lazily on the first player gesture (browsers block audio before that)
// and every call is safe when audio is unavailable, so headless screenshots
// never fail on sound.
const PENTATONIC = [262, 294, 330, 392, 440, 523, 587, 659];

export function createAudio() {
  let context = null;
  let musicTimer = null;
  let muted = false;
  let musicStep = 0;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  /** One short synthesized note: oscillator + gain envelope, then silence. */
  function note(frequency, seconds, type, volume, when = 0) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    try {
      const start = ctx.currentTime + when;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + seconds + 0.05);
    } catch {
      // Audio is decoration: never let it break the game.
    }
  }

  function unlock() {
    const ctx = ensure();
    if (ctx !== null && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function startMusic() {
    if (musicTimer !== null) return;
    // A slow pentatonic simmer: one soft pluck every 0.42 s, wandering the scale.
    musicTimer = window.setInterval(() => {
      if (muted) return;
      musicStep += 1;
      const index = (musicStep * 5 + Math.floor(musicStep / 4)) % PENTATONIC.length;
      note(PENTATONIC[index], 0.5, 'triangle', 0.045);
      if (musicStep % 8 === 0) note(PENTATONIC[0] / 2, 0.9, 'sine', 0.05);
    }, 420);
  }

  return {
    unlock,
    startMusic,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    /** Catch: a bright pluck that climbs one semitone per combo step. */
    catch(combo) {
      const steps = Math.min(combo, 16);
      note(520 * 2 ** (steps / 12), 0.16, 'sine', 0.16);
      note(780 * 2 ** (steps / 12), 0.12, 'triangle', 0.07, 0.03);
    },
    /** Golden shrimp: a little two-note sparkle on top of the catch. */
    shrimp() {
      note(1046, 0.14, 'sine', 0.14);
      note(1568, 0.22, 'sine', 0.12, 0.07);
    },
    /** Burnt lump: a low sawtooth buzz. */
    burnt() {
      note(110, 0.3, 'sawtooth', 0.16);
      note(82, 0.34, 'sawtooth', 0.12, 0.05);
    },
    /** A good ingredient hit the floor: the combo dies with a dull thud. */
    drop() {
      note(180, 0.14, 'triangle', 0.08);
    },
    /** Order finished: a rising four-note jingle. */
    waveDone() {
      [523, 659, 784, 1046].forEach((frequency, index) => note(frequency, 0.2, 'triangle', 0.12, index * 0.09));
    },
    /** Game over: three notes walking down. */
    gameOver() {
      [392, 330, 262].forEach((frequency, index) => note(frequency, 0.35, 'triangle', 0.13, index * 0.16));
    },
  };
}
