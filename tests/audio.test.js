import test from 'node:test';
import assert from 'node:assert/strict';
import { playNote } from '../dist/keys.js';

test('invalid indices and browsers without Web Audio do not start playback', () => {
  globalThis.window = {};
  playNote(48);
  Object.defineProperty(window, 'AudioContext', {
    get() { throw Error('invalid note reached audio setup'); }
  });
  for (const index of [-1, 3.5, 88, NaN, '48']) playNote(index);
});

test('A4 starts at 440 Hz and every partial stops after fading out', () => {
  const voices = [];
  class AudioRecorder {
    currentTime = 1;
    createGain() {
      const envelope = [];
      return {
        envelope, connect() {},
        gain: {
          setValueAtTime: (...event) => envelope.push(event),
          exponentialRampToValueAtTime: (...event) => envelope.push(event)
        }
      };
    }
    createOscillator() {
      const voice = {
        frequency: {},
        connect(node) { this.envelope = node.envelope; return node; },
        start(time) { this.startAt = time; },
        stop(time) { this.stopAt = time; }
      };
      voices.push(voice);
      return voice;
    }
  }
  globalThis.AudioContext = AudioRecorder;
  globalThis.window = { AudioContext: AudioRecorder };
  playNote(48);
  assert.equal(voices[0].frequency.value, 440);
  assert.ok(voices.length > 1);
  for (const voice of voices) {
    const [gain, time] = voice.envelope.at(-1);
    assert.equal(voice.startAt, 1);
    assert.ok(gain <= 0.0001);
    assert.ok(time > voice.startAt && time < voice.stopAt);
  }
  voices.length = 0;
  playNote(87);
  assert.ok(voices.length);
  assert.ok(voices.every(v => v.frequency.value <= 11500));
});
