import { ANNOUNCER } from '../config/dogSelect';

/** The bits of the Web Speech API the announcer uses (so tests can stand in for it). */
export interface SpeechLike {
  speak(utterance: SpeechSynthesisUtterance): void;
  cancel(): void;
  getVoices(): SpeechSynthesisVoice[];
  /** Saying something, or something queued (where the browser reports it). */
  readonly speaking?: boolean;
  readonly pending?: boolean;
  /** Un-stick a paused queue (some browsers park it after a cancel). */
  resume?(): void;
  /** Safari loads its voices a moment after they're first asked for, and says so with 'voiceschanged'. */
  addEventListener?(type: 'voiceschanged', listener: () => void): void;
}

type UtteranceFactory = (text: string) => SpeechSynthesisUtterance;

/**
 * The Choose Your Dog announcer (2026-10-16): "Choose your dog!", each dog's name as it's picked ("Moke!",
 * "Dougie!") and "Begin!", in a deep, slow, theatrical delivery. It's the browser's own text-to-speech voice (Web
 * Speech API), pitched down and slowed: an original presentation, not anyone's recorded or imitated voice. How it
 * sounds depends on the device's voices; some browsers have none, or block speech, in which case it simply says
 * nothing (the words are always on screen too). It only ever speaks after the PLAY press (a user gesture).
 */
export class Announcer {
  /** Told when it starts and stops talking, so the music can dip under the voice. */
  onSpeaking: ((speaking: boolean) => void) | null = null;
  /**
   * Told when a line is over: `ANNOUNCER.afterLine` after the browser says it ended, or `ANNOUNCER.longestLine` after
   * it was asked for if it never says. iPhone speech stops the page's other audio (see AudioManager.afterSpeech).
   */
  onLineOver: (() => void) | null = null;
  /** What happened to the last line (the debug panel): queued, speaking, done, or the browser's error. */
  status = 'quiet';
  private overTimer: ReturnType<typeof setTimeout> | null = null;
  private laterTimer: ReturnType<typeof setTimeout> | null = null;
  private voice: SpeechSynthesisVoice | null = null;
  /** The line being said (events from lines it cut off are ignored). */
  private current: SpeechSynthesisUtterance | null = null;
  private speakingNow = false;
  private quietTimer: ReturnType<typeof setTimeout> | null = null;
  /** The voice is settled once the first line is said: it never changes after (see pickVoice). */
  private voiceSettled = false;
  private warmed = false;

  constructor(
    private readonly speech: SpeechLike | null = browserSpeech(),
    private readonly utterance: UtteranceFactory | null = browserUtterance(),
  ) {
    // Ask for the voices as the page loads, so they're there by PLAY (Safari loads them only once asked).
    try {
      this.voice = pickAnnouncerVoice(speech?.getVoices() ?? []);
      speech?.addEventListener?.('voiceschanged', () => {
        if (!this.voiceSettled) this.voice = pickAnnouncerVoice(speech.getVoices());
      });
    } catch {
      // No voices yet: the first line picks one.
    }
  }

  /**
   * Something to wait for before speaking (the game's audio restarting: a line said meanwhile was lost on iPhone, the
   * owner's audio log, 2026-12-14). Set by the game.
   */
  holdFor: () => Promise<void> | null = () => null;
  private holding = false;

  /** Saying something, about to (a line waiting after a cut-off or a restart), or the browser still busy with a line. */
  get busy(): boolean {
    if (this.laterTimer || this.speakingNow || this.holding) return true;
    try {
      return Boolean(this.speech?.speaking || this.speech?.pending);
    } catch {
      return false;
    }
  }

  /** Can it speak at all here? */
  get available(): boolean {
    return this.speech !== null && this.utterance !== null;
  }

  /**
   * Says `text` (cutting off anything it was still saying). Returns false when it can't speak. Only cancels when
   * something's actually being said, and then speaks a moment later (`ANNOUNCER.afterCancel`): iPhone Safari drops a
   * line spoken straight after a cancel. Otherwise it speaks at once (inside the tap, as phones want).
   */
  say(text: string, retry = true): boolean {
    const speech = this.speech;
    if (!speech || !this.utterance) return false;
    try {
      if (this.laterTimer) clearTimeout(this.laterTimer);
      this.laterTimer = null;
      this.holding = false;
      const busy = Boolean(speech.speaking || speech.pending);
      // The line cut off is no longer current, so its own "ended" (fired by the cancel) is ignored: it used to
      // restart the game's audio in the middle of this new line, losing the name on iPhone (owner, 2026-12-14).
      this.current = null;
      if (busy) speech.cancel();
      const line = this.utterance(text);
      line.pitch = ANNOUNCER.pitch;
      line.rate = ANNOUNCER.rate;
      line.volume = ANNOUNCER.volume;
      const voice = this.pickVoice();
      if (voice && !this.warmed && !busy) {
        // iPhone said the first line in a voice it hadn't used yet silently (the first dog's name, owner
        // 2026-12-14): a silent line in that voice first, inside this same tap, readies it.
        this.warmed = true;
        const warm = this.utterance(ANNOUNCER.warmUp);
        warm.voice = voice;
        warm.lang = voice.lang;
        warm.volume = 0;
        speech.speak(warm);
      }
      if (voice) {
        line.voice = voice;
        line.lang = voice.lang;
      } else {
        line.lang = ANNOUNCER.lang;
      }
      this.current = line;
      line.onstart = () => {
        if (this.current !== line) return;
        this.status = `speaking "${text}"`;
        this.setSpeaking(true);
      };
      line.onend = () => {
        if (this.current !== line) return;
        this.status = `done "${text}"`;
        this.setSpeaking(false);
        this.lineOverIn(ANNOUNCER.afterLine, line);
      };
      line.onerror = (e) => {
        if (this.current !== line) return;
        this.status = `error "${text}": ${(e as SpeechSynthesisErrorEvent | undefined)?.error ?? 'unknown'}`;
        this.setSpeaking(false);
        this.lineOverIn(ANNOUNCER.afterLine, line);
      };
      let started = false;
      const onstart = line.onstart;
      line.onstart = (e) => {
        started = true;
        onstart?.call(line, e);
      };
      const go = () => {
        this.laterTimer = null;
        if (this.current !== line) return;
        speech.speak(line);
        speech.resume?.();
        if (!retry) return;
        this.laterTimer = setTimeout(() => {
          this.laterTimer = null;
          // Dropped (never started, and nothing's being said): once more, as a fresh line.
          if (this.current === line && !started && !speech.speaking) this.say(text, false);
        }, ANNOUNCER.retryAfter * 1000);
      };
      this.status = `queued "${text}"`;
      const hold = this.holdFor();
      if (hold) {
        // Said once the audio's restart is done (plus the wait after a cut-off, if one was cut off).
        this.holding = true;
        void hold.then(() => {
          if (this.current !== line) return;
          this.holding = false;
          this.laterTimer = setTimeout(go, (busy ? ANNOUNCER.afterCancel : ANNOUNCER.afterRestart) * 1000);
        });
      } else if (busy) this.laterTimer = setTimeout(go, ANNOUNCER.afterCancel * 1000);
      else go();
      this.lineOverIn(ANNOUNCER.longestLine, line);
      return true;
    } catch {
      return false;
    }
  }

  stop(): void {
    this.current = null;
    this.holding = false;
    if (this.laterTimer) clearTimeout(this.laterTimer);
    this.laterTimer = null;
    this.setSpeaking(false);
    this.lineOverIn(ANNOUNCER.afterLine, null);
    try {
      this.speech?.cancel();
    } catch {
      // Nothing to stop.
    }
  }

  /**
   * onLineOver in `seconds`, if `line` is still the current one then (a newer line reports its own end, so the game's
   * audio is never restarted while a line is being said). A later call replaces an earlier one.
   */
  private lineOverIn(seconds: number, line: SpeechSynthesisUtterance | null): void {
    if (this.overTimer) clearTimeout(this.overTimer);
    this.overTimer = setTimeout(() => {
      this.overTimer = null;
      if (this.current === line) this.onLineOver?.();
    }, seconds * 1000);
  }

  /** Some browsers never say a line has ended: after ANNOUNCER.longestLine it counts as over anyway. */
  private setSpeaking(speaking: boolean): void {
    if (this.quietTimer) clearTimeout(this.quietTimer);
    this.quietTimer = speaking ? setTimeout(() => this.setSpeaking(false), ANNOUNCER.longestLine * 1000) : null;
    if (speaking === this.speakingNow) return;
    this.speakingNow = speaking;
    this.onSpeaking?.(speaking);
  }

  /**
   * An English voice, preferring ones known to be low (see ANNOUNCER.preferredVoices); null for the default. Settled
   * by the first line and never changed after: switching voice between lines (the voices loading late, after "Choose
   * your dog!") had iPhone say the first line in the new voice silently.
   */
  private pickVoice(): SpeechSynthesisVoice | null {
    if (!this.voiceSettled) {
      this.voice = pickAnnouncerVoice(this.speech?.getVoices() ?? []) ?? this.voice;
      this.voiceSettled = true;
    }
    return this.voice;
  }
}

export function pickAnnouncerVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  // Voices on the device itself first: phones list voices that still need downloading (or the network), which can
  // say nothing at all.
  const all = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  const local = all.filter((v) => v.localService !== false);
  const english = local.length > 0 ? local : all;
  for (const hint of ANNOUNCER.preferredVoices) {
    const found = english.find((v) => v.name.toLowerCase().includes(hint));
    if (found) return found;
  }
  return english.find((v) => v.default) ?? english[0] ?? null;
}

function browserSpeech(): SpeechLike | null {
  try {
    return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  } catch {
    return null;
  }
}

function browserUtterance(): UtteranceFactory | null {
  return typeof SpeechSynthesisUtterance === 'function' ? (text) => new SpeechSynthesisUtterance(text) : null;
}
