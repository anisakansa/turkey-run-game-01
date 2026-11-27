// Every sound the game makes, synthesized live with WebAudio: no audio files are shipped,
// nothing is fetched, and the game stays silent until the player first presses a key or
// clicks (browsers only let audio start after a gesture).

const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, E5: 659.25, G5: 783.99 };

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  /** A short tone: `notes` is a list of [frequency, seconds] played one after another. */
  function tone(notes, type, volume, when = 0) {
    if (muted) return;
    const audio = ensure();
    if (audio === null) return;
    let start = audio.currentTime + when;
    for (const [frequency, seconds] of notes) {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + seconds + 0.02);
      start += seconds;
    }
  }

  /** A burst of filtered noise, for whooshes and thuds. */
  function noise(seconds, volume, lowFrequency) {
    if (muted) return;
    const audio = ensure();
    if (audio === null) return;
    const length = Math.floor(audio.sampleRate * seconds);
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / length);
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFrequency;
    const gain = audio.createGain();
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start();
  }

  return {
    /** Call on the first gesture so later sounds are allowed to play. */
    unlock() {
      ensure();
    },
    toggleMuted() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    gobble() {
      tone([[620, 0.07], [520, 0.07], [660, 0.07], [480, 0.09]], 'square', 0.05);
    },
    jump() {
      noise(0.16, 0.12, 1800);
      tone([[300, 0.12]], 'sine', 0.06);
    },
    pickup() {
      tone([[NOTE.E5, 0.08], [NOTE.G5, 0.12]], 'triangle', 0.12);
    },
    hit() {
      noise(0.22, 0.2, 500);
      tone([[160, 0.18]], 'sawtooth', 0.1);
    },
    spotted() {
      tone([[NOTE.A4, 0.09], [NOTE.C5, 0.09], [NOTE.E5, 0.14]], 'square', 0.08);
    },
    hidden() {
      tone([[NOTE.G4, 0.1], [NOTE.E4, 0.14]], 'sine', 0.07);
    },
    stage() {
      tone([[NOTE.C4, 0.1], [NOTE.E4, 0.1], [NOTE.G4, 0.16]], 'triangle', 0.1);
    },
    caught() {
      tone([[NOTE.G4, 0.16], [NOTE.F4, 0.16], [NOTE.E4, 0.16], [NOTE.D4, 0.3]], 'sawtooth', 0.1);
    },
    escaped() {
      tone(
        [[NOTE.C4, 0.12], [NOTE.E4, 0.12], [NOTE.G4, 0.12], [NOTE.C5, 0.12], [NOTE.E5, 0.12], [NOTE.G5, 0.28]],
        'triangle',
        0.12,
      );
    },
  };
}
