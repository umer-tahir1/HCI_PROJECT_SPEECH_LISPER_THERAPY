// Makes the app's soft sound effects as small WAV files in assets/sounds/.
// Only gentle sine-wave chimes: no buzzers, no harsh "wrong" sounds (master plan §0).
// Run: node scripts/make-sounds.mjs
import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');

const NOTE = {
  G3: 196,
  A3: 220,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  G4: 392,
  A4: 440,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  C6: 1046.5,
};

/** One soft bell note: fade-in (quick by default), long smooth fade-out, a quiet octave on top. */
function bell(freq, start, length, volume, attack = 0.012) {
  return { freq, start, length, volume, attack };
}

/** loop: notes that run past the end wrap around to the start, so the file loops without a seam. */
function render(notes, totalSec, loop = false) {
  const n = Math.ceil(totalSec * RATE);
  const data = new Float32Array(n);
  for (const { freq, start, length, volume, attack: rise } of notes) {
    const s0 = Math.floor(start * RATE);
    const len = Math.floor(length * RATE);
    for (let i = 0; i < len && (loop || s0 + i < n); i++) {
      const t = i / RATE;
      const attack = Math.min(1, t / rise);
      const decay = Math.exp((-4 * t) / length);
      const wave = Math.sin(2 * Math.PI * freq * t) + 0.25 * Math.sin(2 * Math.PI * freq * 2 * t);
      data[(s0 + i) % n] += wave * attack * decay * volume;
    }
  }
  // Fade the very end so it never clicks (a loop already joins smoothly).
  if (!loop) for (let i = 0; i < 200; i++) data[n - 1 - i] *= i / 200;
  return data;
}

function wav(samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) =>
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2),
  );
  return buf;
}

export const SOUNDS = {
  // A light "pop" for picking a tile.
  tap: () => render([bell(NOTE.E5, 0, 0.12, 0.25)], 0.15),
  // Said it! Three rising notes.
  success: () =>
    render(
      [bell(NOTE.C5, 0, 0.5, 0.3), bell(NOTE.E5, 0.12, 0.5, 0.3), bell(NOTE.G5, 0.24, 0.7, 0.3)],
      1,
    ),
  // Nearly / try again: two soft, warm notes that go up (hopeful, never a buzzer).
  gentle: () => render([bell(NOTE.G4, 0, 0.45, 0.25), bell(NOTE.A4, 0.18, 0.6, 0.25)], 0.85),
  // Reward screen and onboarding finish.
  cheer: () =>
    render(
      [
        bell(NOTE.C5, 0, 0.5, 0.25),
        bell(NOTE.E5, 0.1, 0.5, 0.25),
        bell(NOTE.G5, 0.2, 0.5, 0.25),
        bell(NOTE.C6, 0.32, 1.1, 0.3),
        bell(NOTE.G5, 0.32, 1.1, 0.12),
      ],
      1.5,
    ),
  // Calm-Down Mode: one low, slow chime.
  calm: () => render([bell(NOTE.C5 / 2, 0, 2.2, 0.35), bell(NOTE.G4, 0.05, 2.2, 0.12)], 2.4),
  // Background music: a slow, quiet music-box tune (C major pentatonic, so no note ever
  // clashes) over soft low notes. 16 beats at 72 per minute, made to loop without a seam.
  music: () => {
    const beat = 60 / 72;
    const tune = [
      'C5',
      'E5',
      'G5',
      'E5',
      'D5',
      'G4',
      'A4',
      'C5',
      'E5',
      'D5',
      'C5',
      'A4',
      'G4',
      'A4',
      'C5',
      null,
    ];
    const low = ['C4', 'A3', 'G3', 'C4'];
    const notes = [];
    tune.forEach((name, i) => {
      if (name) notes.push(bell(NOTE[name], i * beat, 1.8, 0.11, 0.03));
    });
    low.forEach((name, bar) => {
      notes.push(bell(NOTE[name], bar * 4 * beat, 4 * beat + 1, 0.14, 0.35));
      notes.push(bell(NOTE[name] * 1.5, bar * 4 * beat + 0.05, 4 * beat + 1, 0.05, 0.4));
    });
    return render(notes, tune.length * beat, true);
  },
};

mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(SOUNDS)) {
  writeFileSync(join(OUT, `${name}.wav`), wav(make()));
}
console.log(`make-sounds: wrote ${Object.keys(SOUNDS).length} sounds to assets/sounds/`);
