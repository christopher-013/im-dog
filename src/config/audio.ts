/** Audio levels (0..1). Every sound is synthesized in code (src/audio/synth.ts). */
export const AUDIO = {
  master: 0.8,
  bark: 0.55,
  growl: 0.32,
  sniff: 0.35,
  pickup: 0.3,
  drop: 0.35,
  // Sock Heist.
  surprise: 0.3,
  whoosh: 0.28,
  treatBag: 0.3,
  crunch: 0.4,
  // Drinking at his bowl, and the human topping it up.
  lap: 0.28,
  pour: 0.3,
  discovery: 0.35,
  doorbell: 0.75,
  /** Christmas (D38): the carolers at the door singing "We Wish You a Merry Christmas" (traditional). */
  carol: 0.32,
  /** Malibu the conure, playing with Moke. */
  chirp: 0.3,
  /** The squeaky fish toy, on each bite. */
  squeak: 0.32,
  /** Fireworks after Liam's Obstacle Course: the fanfare and the pops. */
  fireworks: 0.4,
  /**
   * Choose Your Dog (2026-10-16): the announcer's stinger under "Choose your dog!", a blip as the highlight moves
   * from dog to dog, and the hit under "Begin!". Original, synthesized; no samples.
   */
  announce: 0.5,
  dogSwitch: 0.25,
  begin: 0.45,
  /**
   * The carol: "We Wish You a Merry Christmas" (a traditional English carol, public domain), its first verse, in G.
   * Each note is [semitones above middle C, beats]; a beat lasts `beat` s. Sung by a little choir of soft voices.
   */
  carolTune: {
    beat: 0.4,
    notes: [
      [2, 1], [7, 1], [7, 0.5], [9, 0.5], [7, 0.5], [6, 0.5], [4, 1], [4, 1], [4, 1],
      [9, 1], [9, 0.5], [11, 0.5], [9, 0.5], [7, 0.5], [6, 1], [2, 1], [2, 1],
      [11, 1], [11, 0.5], [12, 0.5], [11, 0.5], [9, 0.5], [7, 1], [4, 1], [2, 0.5], [2, 0.5],
      [4, 1], [9, 1], [6, 1], [7, 2],
    ] as const,
  },
  /** Classic descending DING-DONG; the whole chime ends before the one-second audio cleanup. */
  doorbellChime: {
    notes: [659.25, 523.25],
    gap: 0.38,
    attack: 0.006,
    decay: 0.55,
    duration: 0.58,
    layers: [[1, 0.65], [2.76, 0.08]],
  },
  /**
   * Mid-range layers for the two low sounds, so they survive a phone's small speaker (which plays almost nothing
   * below ~400 Hz): the growl's throaty rasp (gain of a 1.15 kHz band) and a soft "tock" on the drop (peak; 0 = none).
   * Measured through a phone-speaker filter (two 400 Hz high-passes): growl −36.7 → −29.0 dB, drop −42 → −32.4 dB
   * (the bark is −26.4); on full-range speakers both change by under 0.5 dB.
   */
  speakerPresence: { growlRasp: 2.5, dropTap: 0.45 },
  /** Random pitch variation (±fraction), so repeated sounds don't feel canned. */
  pitchVariation: 0.08,
  /**
   * iPhone audio session (Safari's Audio Session API). 'playback' is heard even with the ringer switch on silent,
   * like a video, and pauses other apps' music while the game plays sound. 'ambient' would respect the silent
   * switch and mix with music instead.
   */
  iosSession: 'playback',
  /** The audio session types a phone test may ask for (`?session=…`, see AudioManager.sessionOverride). */
  sessionTypes: ['auto', 'playback', 'ambient', 'transient', 'transient-solo'] as readonly string[],
  /**
   * Seconds after the audio is stopped by something other than the game (iPhone speech) before it's resumed
   * without a tap; a moment, so the interruption has ended.
   */
  reviveDelay: 0.3,
  /** After a line, how many seconds at most to wait for the speech voice to be quiet before restarting the audio. */
  quietTries: 4,
} as const;

/** Background music: an original 8-bit island-lounge tune, synthesized in code (src/audio/music.ts). */
export const MUSIC = {
  /**
   * Loudness (0..1, before AUDIO.master). Measured on a full offline render: 0.09 averages about −36 dB, some 7 dB
   * under a bark (−28.6 dB at its loudest), and only 1.3 dB less through a phone-speaker filter (it lives in the
   * midrange). Peaks stay far from clipping.
   */
  level: 0.09,
  /** On the pause screen it carries on, a little quieter (fraction of `level`). */
  pausedLevel: 0.45,
  /** While the Choose Your Dog announcer speaks, the music dips to this (fraction), so the voice comes through. */
  voiceDuck: 0.4,
  /** Fade in and out (s). */
  fade: 1.5,
  /** Notes are scheduled this far ahead (s), topped up this often (s). */
  lookahead: 0.35,
  tick: 0.1,
  /**
   * The ride's song: "Sundown Run" (fast synthwave, owner 2026-10-17), or the backup they asked to keep, "Last Light"
   * (`'lastLight'`).
   */
  rideSong: 'sundownRun' as 'sundownRun' | 'lastLight',
} as const;
