import { describe, expect, it } from 'vitest';
import { AUDIO } from '../config/audio';
import { carol } from './synth';

describe('the carol (Christmas, D38)', () => {
  it('sings "We Wish You a Merry Christmas" in G, note by note, and is done in about 10 seconds', () => {
    const voices: { frequency: { value: number }; startAt: number; stopAt: number; vibrato: boolean }[] = [];
    const node = { connect(destination: unknown) { return destination; } };
    const ctx = {
      createOscillator: () => {
        const voice = { frequency: { value: 0 }, startAt: 0, stopAt: 0, vibrato: false, type: '',
          start(at: number) { this.startAt = at; }, stop(at: number) { this.stopAt = at; }, connect: node.connect };
        voices.push(voice);
        return voice;
      },
      createGain: () => ({ gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: node.connect }),
    } as unknown as AudioContext;
    carol(ctx, {} as AudioNode, 2, 1, {} as AudioBuffer);
    // Each sung voice comes with its vibrato: tunes are the voices above 100 Hz.
    const sung = voices.filter((v) => v.frequency.value > 100);
    const firstNotes = sung.filter((v, i, all) => i === 0 || v.startAt !== all[i - 1]!.startAt).slice(0, 5).map((v) => Math.round(v.frequency.value));
    // D, G, G, A, G: "We wish you a…"
    expect(firstNotes).toEqual([294, 392, 392, 440, 392]);
    const end = Math.max(...voices.map((v) => v.stopAt)) - 2;
    const beats = AUDIO.carolTune.notes.reduce((sum, [, b]) => sum + b, 0);
    expect(end).toBeCloseTo(beats * AUDIO.carolTune.beat, 3);
    expect(end).toBeGreaterThan(9);
    expect(end).toBeLessThan(12.5); // inside the sound's cleanup time
  });
});
