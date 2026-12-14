import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUDIO } from '../config/audio';
import { AudioManager } from './AudioManager';

/** Just enough Web Audio for AudioManager: counts the sounds it starts, and lets a test set the context's state. */
class FakeContext {
  static last: FakeContext | null = null;
  state: string = 'running';
  sampleRate = 48000;
  currentTime = 0;
  destination = {};
  resumes = 0;
  started = 0;
  constructor() {
    FakeContext.last = this;
  }
  /** Like a browser: the state only changes a moment later. */
  resume(): Promise<void> {
    this.resumes++;
    return Promise.resolve().then(() => {
      this.state = 'running';
    });
  }
  suspend(): Promise<void> {
    this.state = 'suspended';
    return Promise.resolve();
  }
  close(): Promise<void> {
    this.state = 'closed';
    return Promise.resolve();
  }
  createBuffer(_channels: number, length: number) {
    return { duration: length / this.sampleRate, getChannelData: () => new Float32Array(length) };
  }
  private node() {
    const param = () => ({
      value: 0,
      setValueAtTime() {},
      linearRampToValueAtTime() {},
      exponentialRampToValueAtTime() {},
      cancelScheduledValues() {},
    });
    const node = {
      gain: param(),
      frequency: param(),
      detune: param(),
      delayTime: param(),
      Q: param(),
      type: '',
      curve: null,
      buffer: null,
      onended: null,
      connect: (target: unknown) => target,
      disconnect() {},
      setPeriodicWave() {},
      start: () => this.started++,
      stop() {},
    };
    return node;
  }
  createGain = () => this.node();
  createOscillator = () => this.node();
  createBiquadFilter = () => this.node();
  createWaveShaper = () => this.node();
  createBufferSource = () => this.node();
  createDelay = () => this.node();
  createPeriodicWave = () => ({});
}

const globals = globalThis as unknown as Record<string, unknown>;

describe('AudioManager (phones)', () => {
  let session: { type: string };

  beforeEach(() => {
    session = { type: 'auto' };
    globals.AudioContext = FakeContext;
    globals.window = { setTimeout: () => 0 };
    Object.defineProperty(globalThis, 'navigator', { value: { audioSession: session }, configurable: true });
  });

  afterEach(() => {
    delete globals.AudioContext;
    delete globals.window;
  });

  it('asks iPhones to play through the silent switch, before the audio starts', () => {
    new AudioManager().unlock();
    expect(session.type).toBe(AUDIO.iosSession);
    expect(session.type).toBe('playback');
  });

  it('takes another session type for a phone test (?session=ambient), and ignores a made-up one', () => {
    const audio = new AudioManager();
    audio.sessionOverride = 'ambient';
    audio.unlock();
    expect(session.type).toBe('ambient');
    session.type = 'auto';
    const other = new AudioManager();
    other.sessionOverride = 'loud';
    other.unlock();
    expect(session.type).toBe('playback');
  });

  it('never changes the audio session once the audio has started (that silenced the music on iPhone)', () => {
    const audio = new AudioManager();
    audio.unlock();
    const types: string[] = [];
    let current = session.type;
    Object.defineProperty(session, 'type', { get: () => current, set: (v: string) => { current = v; types.push(v); }, configurable: true });
    audio.duckForVoice(true);
    audio.afterSpeech();
    expect(types).toEqual([]);
    expect(audio.session).toBe('playback');
  });

  it('restarts audio that iPhone speech stopped once the line is over, not while the voice is still talking', async () => {
    const timers: (() => void)[] = [];
    globals.window = { setTimeout: (fn: () => void) => timers.push(fn) };
    const audio = new AudioManager();
    audio.unlock();
    const ctx = FakeContext.last! as FakeContext & { onstatechange: (() => void) | null };
    const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
    // A line starts and interrupts the audio: nothing is resumed under the voice (that stayed silent on iPhone).
    audio.duckForVoice(true);
    ctx.state = 'interrupted';
    ctx.onstatechange?.();
    expect(timers).toHaveLength(0);
    expect(ctx.resumes).toBe(0);
    // The line ends: paused and started again.
    audio.afterSpeech();
    await settle();
    expect(ctx.resumes).toBe(1);
    expect(ctx.state).toBe('running');
    // Later lines restart it too; its own pause inside a restart doesn't count as something stopping the audio.
    audio.afterSpeech();
    expect(ctx.state).toBe('suspended');
    ctx.onstatechange?.();
    expect(audio.stops).toBe(1);
    expect(timers).toHaveLength(0);
    await settle();
    expect(ctx.resumes).toBe(2);
    // Even reading "running" (iPhone leaves it silent) it's restarted after each line, but never by a tap: a tap on
    // Choose Your Dog says a name, and a restart as it starts lost the name on iPhone.
    audio.afterSpeech();
    await settle();
    expect(ctx.resumes).toBe(3);
    audio.wake();
    await settle();
    expect(ctx.resumes).toBe(3);
    expect(audio.restarts).toBe(3);
    expect(audio.log).toMatch(/restart \(line over\)/);
    expect(audio.log).not.toMatch(/tap/);
  });

  it('restarts audio stopped with no line being said a moment later; never on a browser whose speech leaves it alone', async () => {
    const timers: (() => void)[] = [];
    globals.window = { setTimeout: (fn: () => void) => timers.push(fn) };
    const desktop = new AudioManager();
    desktop.unlock();
    desktop.afterSpeech();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(FakeContext.last!.resumes).toBe(0);
    expect(desktop.restarts).toBe(0);
    const audio = new AudioManager();
    audio.unlock();
    const ctx = FakeContext.last! as FakeContext & { onstatechange: (() => void) | null };
    ctx.state = 'interrupted';
    ctx.onstatechange?.();
    expect(timers).toHaveLength(1);
    timers.shift()!();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ctx.state).toBe('running');
  });

  it("never restarts the audio while the speech voice is busy (a silent warm-up line too): it waits for the line's end", async () => {
    const timers: (() => void)[] = [];
    globals.window = { setTimeout: (fn: () => void) => timers.push(fn) };
    let speaking = true;
    const audio = new AudioManager();
    audio.isSpeechBusy = () => speaking;
    audio.unlock();
    const ctx = FakeContext.last! as FakeContext & { onstatechange: (() => void) | null };
    ctx.state = 'interrupted';
    ctx.onstatechange?.(); // the warm-up line, which isn't a line the music dips for, stops the audio
    expect(timers).toHaveLength(0);
    // Quiet when the stop came, but a line started before the restart was due: still nothing.
    speaking = false;
    ctx.onstatechange?.();
    speaking = true;
    timers.shift()!();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ctx.resumes).toBe(0);
    // The 3 s safety says the line is over while it's still being said: it waits for quiet...
    audio.afterSpeech();
    expect(timers).toHaveLength(1);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ctx.resumes).toBe(0);
    // ...and restarts once the line has ended.
    speaking = false;
    timers.shift()!();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ctx.resumes).toBe(1);
    expect(ctx.state).toBe('running');
    // A voice that never goes quiet: restarted anyway after AUDIO.quietTries seconds.
    speaking = true;
    audio.afterSpeech();
    for (let i = 0; i < AUDIO.quietTries; i++) timers.shift()!();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ctx.resumes).toBe(2);
  });

  it('says when a restart is under way (the announcer holds lines for it), and when it is done', async () => {
    const audio = new AudioManager();
    audio.unlock();
    const ctx = FakeContext.last! as FakeContext & { onstatechange: (() => void) | null };
    ctx.state = 'interrupted';
    ctx.onstatechange?.();
    expect(audio.restarting).toBeNull();
    audio.afterSpeech();
    const pending = audio.restarting;
    expect(pending).not.toBeNull();
    await pending;
    expect(audio.restarting).toBeNull();
    expect(ctx.state).toBe('running');
  });

  it('leaves audio silenced on purpose (page hidden) asleep until the next tap', async () => {
    const audio = new AudioManager();
    audio.unlock();
    const ctx = FakeContext.last!;
    audio.suspend();
    audio.afterSpeech();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ctx.resumes).toBe(0);
    expect(ctx.state).toBe('suspended');
    audio.wake();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ctx.state).toBe('running');
  });

  it("wakes audio that iOS 'interrupted' (a call, the lock screen), not only 'suspended' audio", async () => {
    const audio = new AudioManager();
    audio.unlock();
    const ctx = FakeContext.last!;
    ctx.state = 'interrupted';
    audio.play('bark');
    expect(ctx.started).toBe(0); // asleep: nothing plays
    audio.wake();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ctx.resumes).toBe(1);
    expect(ctx.state).toBe('running');
  });

  it("plays a sound asked for just after a wake, instead of dropping it", async () => {
    const audio = new AudioManager();
    audio.unlock();
    const ctx = FakeContext.last!;
    ctx.state = 'suspended';
    audio.wake(); // the tap on the bark button...
    audio.play('bark'); // ...and the bark it asked for, while the audio is still waking
    expect(ctx.started).toBe(0);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ctx.started).toBeGreaterThan(0);
  });

  it('plays the music only once play has begun, and follows the Music settings: song, off, volume', () => {
    vi.useFakeTimers();
    try {
      const audio = new AudioManager();
      audio.unlock();
      expect(audio.musicPlaying).toBe(null); // the menu: not yet
      audio.startMusic();
      expect(audio.musicPlaying).toBe('hawaiian');
      expect(FakeContext.last!.started).toBeGreaterThan(0); // the first notes are scheduled
      audio.setMusic('japan', 1); // crossfades to the other song
      expect(audio.musicPlaying).toBe('japan');
      audio.setMusic('off', 1);
      vi.advanceTimersByTime(3000); // fades out, then stops
      expect(audio.musicPlaying).toBe(null);
      audio.setMusic('hawaiian', 0); // volume 0 is as good as off
      expect(audio.musicPlaying).toBe(null);
      audio.setMusic('hawaiian', 0.5);
      expect(audio.musicPlaying).toBe('hawaiian');
    } finally {
      vi.useRealTimers();
    }
  });

  it("plays Choose Your Dog's fight theme on that screen (before play begins), then hands over to the chosen song", () => {
    vi.useFakeTimers();
    try {
      const audio = new AudioManager();
      audio.setMusic('japan', 1);
      audio.unlock(); // the PLAY press
      audio.selectMusic(true);
      expect(audio.musicPlaying).toBe('fight');
      audio.duckForVoice(true); // the announcer: it dips, it doesn't stop
      expect(audio.musicPlaying).toBe('fight');
      audio.duckForVoice(false);
      audio.selectMusic(false); // BEGIN...
      audio.startMusic();
      expect(audio.musicPlaying).toBe('japan');
      vi.advanceTimersByTime(3000);
      expect(audio.musicPlaying).toBe('japan');

      const back = new AudioManager();
      back.unlock();
      back.selectMusic(true);
      back.selectMusic(false); // BACK to the title: quiet again
      vi.advanceTimersByTime(3000);
      expect(back.musicPlaying).toBe(null);
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps Choose Your Dog quiet too when the player turned the music off', () => {
    const audio = new AudioManager();
    audio.setMusic('off', 1);
    audio.unlock();
    audio.selectMusic(true);
    expect(audio.musicPlaying).toBe(null);
  });

  it('keeps the music off from the start when the player turned it off', () => {
    const audio = new AudioManager();
    audio.setMusic('off', 1);
    audio.unlock();
    audio.startMusic();
    expect(audio.musicPlaying).toBe(null);
  });

  it('never throws when a phone has no Web Audio, and leaves a running context alone', () => {
    delete globals.AudioContext;
    const none = new AudioManager();
    expect(() => {
      none.unlock();
      none.wake();
      none.play('growl');
    }).not.toThrow();
    expect(none.status).toBe('unavailable');

    globals.AudioContext = FakeContext;
    const audio = new AudioManager();
    audio.unlock();
    audio.wake();
    expect(FakeContext.last!.resumes).toBe(0);
  });
});
