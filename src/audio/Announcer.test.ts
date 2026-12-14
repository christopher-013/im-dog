import { describe, expect, it, vi } from 'vitest';
import { ANNOUNCER } from '../config/dogSelect';
import { Announcer, pickAnnouncerVoice, type SpeechLike } from './Announcer';

const voice = (name: string, lang = 'en-US', isDefault = false) => ({ name, lang, default: isDefault, localService: true, voiceURI: name }) as SpeechSynthesisVoice;

function fakeSpeech(voices: SpeechSynthesisVoice[] = []) {
  const said: SpeechSynthesisUtterance[] = [];
  const warmUps: SpeechSynthesisUtterance[] = [];
  let cancelled = 0;
  // Like a browser: speaking from a speak() until its line ends or is cancelled.
  const speech = {
    speaking: false as boolean, pending: false,
    // The silent warm-up before the first line (ANNOUNCER.warmUp) is kept apart from what's said.
    speak: (u: SpeechSynthesisUtterance) => { (u.volume === 0 ? warmUps : said).push(u); speech.speaking = true; },
    cancel: () => { cancelled++; speech.speaking = false; },
    getVoices: () => voices,
    resume: () => {},
  } satisfies SpeechLike & { speaking: boolean };
  const make = (text: string) => ({ text, pitch: 1, rate: 1, volume: 1, lang: '', voice: null }) as unknown as SpeechSynthesisUtterance;
  return { speech, make, said, warmUps, cancelled: () => cancelled };
}

describe('the Choose Your Dog announcer', () => {
  it("settles on one voice for good, loaded before the first line; readies it with a silent line first (iPhone)", () => {
    const voices: SpeechSynthesisVoice[] = [];
    let changed: (() => void) | null = null;
    const f = fakeSpeech(voices);
    const speech = { ...f.speech, getVoices: () => voices, addEventListener: (_: string, fn: () => void) => { changed = fn; } };
    const announcer = new Announcer(speech, f.make);
    // Safari loads its voices a moment after the page asks, before PLAY.
    voices.push(voice('Samantha', 'en-US', true), voice('Daniel', 'en-GB'));
    changed!();
    announcer.say(ANNOUNCER.choose);
    expect(f.warmUps).toHaveLength(1);
    expect(f.warmUps[0]!.voice?.name).toBe('Daniel');
    expect(f.said[0]!.voice?.name).toBe('Daniel');
    // More voices later never change it, and there's only the one warm-up.
    voices.unshift(voice('Arthur', 'en-GB'));
    changed!();
    f.speech.speaking = false;
    announcer.say(ANNOUNCER.dogName('Nori'));
    expect(f.said.map((u) => u.voice?.name)).toEqual(['Daniel', 'Daniel']);
    expect(f.warmUps).toHaveLength(1);
  });

  it('is busy while a line waits after a cut-off, while it is said, and not once it is over', () => {
    vi.useFakeTimers();
    try {
      const f = fakeSpeech();
      const announcer = new Announcer(f.speech, f.make);
      expect(announcer.busy).toBe(false);
      announcer.say(ANNOUNCER.choose);
      expect(announcer.busy).toBe(true); // the browser is saying it
      announcer.say(ANNOUNCER.dogName('Nori'));
      f.speech.speaking = false; // cut off; the name waits a moment
      expect(announcer.busy).toBe(true);
      vi.advanceTimersByTime(5000);
      f.said.at(-1)!.onend?.(new Event('end') as SpeechSynthesisEvent);
      f.speech.speaking = false;
      expect(announcer.busy).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("holds a name while the game's audio is restarting, says it once that's done, and a newer pick replaces it", async () => {
    vi.useFakeTimers();
    try {
      const f = fakeSpeech();
      const announcer = new Announcer(f.speech, f.make);
      let finish: () => void = () => {};
      let restart: Promise<void> | null = new Promise<void>((resolve) => (finish = resolve));
      announcer.holdFor = () => restart;
      announcer.say(ANNOUNCER.dogName('Duggie')); // tapped while the audio is still restarting
      expect(f.said).toHaveLength(0);
      expect(announcer.busy).toBe(true); // so no other restart starts under it
      announcer.say(ANNOUNCER.dogName('Nori')); // a quicker second pick: only the latest is said
      restart = null;
      finish();
      await vi.advanceTimersByTimeAsync(ANNOUNCER.afterRestart * 1000 + 10);
      expect(f.said.map((u) => u.text)).toEqual(['Nori!']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the default voice for every line if the voices only arrive after the first one', () => {
    const voices: SpeechSynthesisVoice[] = [];
    const f = fakeSpeech(voices);
    const announcer = new Announcer({ ...f.speech, getVoices: () => voices }, f.make);
    announcer.say(ANNOUNCER.choose);
    voices.push(voice('Daniel', 'en-GB'));
    announcer.say(ANNOUNCER.dogName('Nori'));
    expect(f.said.every((u) => u.voice === null)).toBe(true);
    expect(f.warmUps).toHaveLength(0);
  });

  it("calls out each dog's name as it's picked: at once when quiet, a moment after cutting off a line (iPhone)", () => {
    vi.useFakeTimers();
    try {
      const f = fakeSpeech([voice('Daniel', 'en-GB')]);
      const announcer = new Announcer(f.speech, f.make);
      announcer.say(ANNOUNCER.dogName('Moke'));
      expect(f.said.map((u) => u.text)).toEqual(['Moke!']); // straight away, inside the tap
      expect(f.cancelled()).toBe(0); // nothing to cut off
      announcer.say(ANNOUNCER.dogName('Dougie'));
      expect(f.cancelled()).toBe(1);
      expect(f.said.map((u) => u.text)).toEqual(['Moke!']); // not straight after the cancel…
      vi.advanceTimersByTime(ANNOUNCER.afterCancel * 1000 + 5);
      expect(f.said.map((u) => u.text)).toEqual(['Moke!', 'Dougie!']); // …a moment later
      // Picked again before that moment: only the latest is said.
      announcer.say(ANNOUNCER.dogName('Nori'));
      announcer.say(ANNOUNCER.dogName('Moke'));
      vi.advanceTimersByTime(ANNOUNCER.afterCancel * 1000 + 5);
      expect(f.said.map((u) => u.text)).toEqual(['Moke!', 'Dougie!', 'Moke!']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('after each line, says it is surely over (so the game can bring the audio back up), even if the browser never does', () => {
    vi.useFakeTimers();
    try {
      const f = fakeSpeech();
      const announcer = new Announcer(f.speech, f.make);
      let over = 0;
      announcer.onLineOver = () => over++;
      announcer.say('Choose your dog!');
      vi.advanceTimersByTime(ANNOUNCER.longestLine * 1000 - 100);
      expect(over).toBe(0);
      vi.advanceTimersByTime(200);
      expect(over).toBe(1);
      expect(announcer.status).toMatch(/queued "Choose your dog!"/);
    } finally {
      vi.useRealTimers();
    }
  });

  it("ignores the end of a line it cut off: no 'line over' while the next line (a dog's name) is being said", () => {
    vi.useFakeTimers();
    try {
      const f = fakeSpeech();
      // Like iPhone Safari: cancelling a line reports its end straight away.
      const cancel = f.speech.cancel;
      f.speech.cancel = () => { cancel(); f.said.at(-1)?.onend?.(new Event('end') as SpeechSynthesisEvent); };
      const announcer = new Announcer(f.speech, f.make);
      let over = 0;
      announcer.onLineOver = () => over++;
      announcer.say('Choose your dog!');
      announcer.say('Nori!'); // tapped while the first line is still being said
      vi.advanceTimersByTime(ANNOUNCER.afterCancel * 1000 + 10);
      expect(f.said.map((u) => u.text)).toEqual(['Choose your dog!', 'Nori!']);
      vi.advanceTimersByTime(ANNOUNCER.afterLine * 1000 + 10);
      expect(over).toBe(0); // the game's audio isn't restarted under "Nori!"
      f.said[1]!.onend?.(new Event('end') as SpeechSynthesisEvent);
      vi.advanceTimersByTime(ANNOUNCER.afterLine * 1000 + 10);
      expect(over).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('says a dropped line once more (iPhone drops a line said just after cutting one off), but only once', () => {
    vi.useFakeTimers();
    try {
      const f = fakeSpeech();
      const announcer = new Announcer(f.speech, f.make);
      announcer.say('Choose your dog!');
      // The phone drops what's said next: nothing starts, nothing is being said.
      f.speech.speak = (u: SpeechSynthesisUtterance) => { f.said.push(u); f.speech.speaking = false; };
      announcer.say('Nori!');
      vi.advanceTimersByTime(ANNOUNCER.afterCancel * 1000 + 10);
      expect(f.said.map((u) => u.text)).toEqual(['Choose your dog!', 'Nori!']);
      vi.advanceTimersByTime(ANNOUNCER.retryAfter * 1000);
      expect(f.said.map((u) => u.text)).toEqual(['Choose your dog!', 'Nori!', 'Nori!']);
      vi.advanceTimersByTime(5000);
      expect(f.said).toHaveLength(3); // not again
      // A line that starts isn't repeated.
      f.speech.speak = (u: SpeechSynthesisUtterance) => { f.said.push(u); u.onstart?.(new Event('start') as SpeechSynthesisEvent); };
      announcer.say('Mokey!');
      vi.advanceTimersByTime(5000);
      expect(f.said.filter((u) => u.text === 'Mokey!')).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('says a line is over a moment after the browser says it ended (once, not again at the safety timeout)', () => {
    vi.useFakeTimers();
    try {
      const f = fakeSpeech();
      const announcer = new Announcer(f.speech, f.make);
      let over = 0;
      announcer.onLineOver = () => over++;
      announcer.say('Nori!');
      f.said[0]!.onend?.(new Event('end') as SpeechSynthesisEvent);
      expect(announcer.status).toBe('done "Nori!"');
      vi.advanceTimersByTime(ANNOUNCER.afterLine * 1000 + 10);
      expect(over).toBe(1);
      vi.advanceTimersByTime(ANNOUNCER.longestLine * 1000);
      expect(over).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('says when it starts and stops talking (the music dips under it), ignoring lines it cut off', () => {
    vi.useFakeTimers();
    try {
      const f = fakeSpeech();
      const announcer = new Announcer(f.speech, f.make);
      const heard: boolean[] = [];
      announcer.onSpeaking = (speaking) => heard.push(speaking);
      announcer.say('Choose your dog!');
      const first = f.said[0]!;
      first.onstart?.({} as SpeechSynthesisEvent);
      expect(heard).toEqual([true]);
      announcer.say('Moke!'); // cuts the first line off...
      vi.advanceTimersByTime(ANNOUNCER.afterCancel * 1000 + 5);
      const second = f.said[1]!;
      first.onend?.({} as SpeechSynthesisEvent); // ...whose late "ended" mustn't bring the music back up
      second.onstart?.({} as SpeechSynthesisEvent);
      expect(heard).toEqual([true]);
      second.onend?.({} as SpeechSynthesisEvent);
      expect(heard).toEqual([true, false]);

      // A browser that never says a line ended: the music comes back up anyway.
      announcer.say('Begin!');
      vi.advanceTimersByTime(ANNOUNCER.afterCancel * 1000 + 5);
      f.said[2]!.onstart?.({} as SpeechSynthesisEvent);
      expect(heard).toEqual([true, false, true]);
      vi.advanceTimersByTime(ANNOUNCER.longestLine * 1000 + 10);
      expect(heard).toEqual([true, false, true, false]);

      // Stopping (BACK) while it talks: the music comes back up.
      announcer.say('Dougie!');
      vi.advanceTimersByTime(ANNOUNCER.afterCancel * 1000 + 5);
      f.said[3]!.onstart?.({} as SpeechSynthesisEvent);
      announcer.stop();
      expect(heard).toEqual([true, false, true, false, true, false]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('says its lines low and slow (deep, theatrical), cutting off anything it was still saying', () => {
    vi.useFakeTimers();
    const f = fakeSpeech([voice('Samantha'), voice('Daniel', 'en-GB')]);
    const announcer = new Announcer(f.speech, f.make);
    expect(announcer.available).toBe(true);
    expect(announcer.say(ANNOUNCER.choose)).toBe(true);
    expect(announcer.say(ANNOUNCER.begin)).toBe(true);
    vi.advanceTimersByTime(ANNOUNCER.afterCancel * 1000 + 5);
    vi.useRealTimers();
    expect(f.said.map((u) => u.text)).toEqual(['Choose your dog!', 'Begin!']);
    for (const u of f.said) {
      expect(u.pitch).toBeLessThan(0.6);
      expect(u.rate).toBeLessThan(1);
      expect(u.voice?.name).toBe('Daniel');
    }
    expect(f.cancelled()).toBe(1); // only the line it cut off
  });

  it("prefers a low English voice, never mistaking 'Female' for 'male', else the default English one", () => {
    expect(pickAnnouncerVoice([voice('Google UK English Female'), voice('Google UK English Male')])?.name).toBe('Google UK English Male');
    expect(pickAnnouncerVoice([voice('Google UK English Female'), voice('Zira', 'en-US', true)])?.name).toBe('Zira');
    expect(pickAnnouncerVoice([voice('Thomas', 'fr-FR'), voice('Anna', 'de-DE')])).toBeNull();
    expect(pickAnnouncerVoice([])).toBeNull();
    // A voice that isn't on the device (it would need downloading) only if there's nothing else.
    const remote = { ...voice('Daniel', 'en-GB'), localService: false } as SpeechSynthesisVoice;
    expect(pickAnnouncerVoice([remote, voice('Samantha')])?.name).toBe('Samantha');
    expect(pickAnnouncerVoice([remote])?.name).toBe('Daniel');
  });

  it("can't speak (no speech, or it throws): says so, and never breaks the game", () => {
    expect(new Announcer(null, null).say('Begin!')).toBe(false);
    expect(new Announcer(null, null).available).toBe(false);
    const throwing: SpeechLike = { speak: () => { throw new Error('not allowed'); }, cancel: () => {}, getVoices: () => [] };
    const f = fakeSpeech();
    expect(new Announcer(throwing, f.make).say('Begin!')).toBe(false);
    expect(() => new Announcer(throwing, f.make).stop()).not.toThrow();
  });
});
