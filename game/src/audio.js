// Sound: every effect is synthesized with WebAudio — short oscillator blips, filtered
// noise for pouring and the sea, and a little arpeggio for the win. Nothing is loaded
// from a file. The audio context starts on the player's first click, as browsers require.

/** Make the sound board. Call `unlock()` from a user gesture before any other sound. */
export function createAudio() {
  let context = null;
  let master = null;
  let ambient = null;

  /** Create the context (only from a click or key press) and start the sea ambience. */
  function unlock() {
    if (context) {
      if (context.state === 'suspended') void context.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      startAmbient();
    } catch {
      context = null;
    }
  }

  /** A quiet looping wash of filtered noise: the sea against the rocks. */
  function startAmbient() {
    if (!context || ambient) return;
    const length = context.sampleRate * 2;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = context.createGain();
    gain.gain.value = 0.05;
    const lfo = context.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoGain = context.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
    lfo.start();
    ambient = { source, lfo };
  }

  /** A short tone that slides from one frequency to another. */
  function tone(freqFrom, freqTo, seconds, type, volume, when = 0) {
    if (!context) return;
    const start = context.currentTime + when;
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freqFrom, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), start + seconds);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }

  /** A burst of filtered noise, for pours, wind and the lamp catching. */
  function noise(seconds, filterFreq, volume, when = 0) {
    if (!context) return;
    const start = context.currentTime + when;
    const length = Math.ceil(context.sampleRate * seconds);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
  }

  return {
    unlock,
    /** A soft click for any button or selection. */
    click() {
      tone(660, 520, 0.07, 'sine', 0.18);
    },
    /** A footstep on the garden path. */
    step() {
      noise(0.06, 500, 0.12);
    },
    /** Two bright notes: something found. */
    pickup() {
      tone(523, 523, 0.12, 'triangle', 0.25);
      tone(784, 784, 0.18, 'triangle', 0.25, 0.1);
    },
    /** A low clunk and a click: a lock giving way. */
    unlockSound() {
      tone(180, 90, 0.16, 'square', 0.2);
      tone(880, 880, 0.08, 'sine', 0.2, 0.14);
    },
    /** Oil glugging into the lamp. */
    pour() {
      noise(0.7, 900, 0.2);
      tone(300, 140, 0.6, 'sine', 0.1);
    },
    /** The lamp catches: a whoosh, then a warm chord. */
    ignite() {
      noise(0.5, 2400, 0.25);
      tone(262, 262, 0.9, 'triangle', 0.16, 0.3);
      tone(330, 330, 0.9, 'triangle', 0.16, 0.3);
      tone(392, 392, 0.9, 'triangle', 0.16, 0.3);
    },
    /** Bram's meow: a little slide up, then down. */
    meow() {
      tone(620, 880, 0.16, 'sawtooth', 0.07);
      tone(880, 520, 0.22, 'sawtooth', 0.07, 0.16);
    },
    /** The win: a rising arpeggio over the sea. */
    win() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, index) => tone(freq, freq, 0.5, 'triangle', 0.22, index * 0.13));
      tone(1319, 1319, 0.9, 'triangle', 0.18, 0.55);
    },
  };
}
