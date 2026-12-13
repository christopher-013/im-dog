/**
 * Seasonal content (Phase 6, D30): built in and switched on by the calendar, never fetched. Months are 1–12 and the
 * window includes both ends, in the player's own local time.
 */
export const HALLOWEEN = {
  from: { month: 10, day: 17 },
  to: { month: 11, day: 1 },
} as const;

/** The pause screen's Halloween choices: by the date, always, or never. */
export const HALLOWEEN_CHOICES = ['auto', 'on', 'off'] as const;
export type HalloweenChoice = (typeof HALLOWEEN_CHOICES)[number];

/** Is `date` inside the Halloween window (17 October – 1 November, any year)? */
export function isHalloweenDate(date: Date): boolean {
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  return md >= HALLOWEEN.from.month * 100 + HALLOWEEN.from.day && md <= HALLOWEEN.to.month * 100 + HALLOWEEN.to.day;
}

/** Whether Halloween is on: the player's choice, or the calendar for 'auto'. */
export function halloweenOn(choice: HalloweenChoice, now: Date = new Date()): boolean {
  return choice === 'on' || (choice === 'auto' && isHalloweenDate(now));
}

/**
 * Christmas (owner, 2026-12-13, D38): the dogs' Christmas costumes and Santa's sleigh in the Garage, through the
 * holidays and ending on 26 December. Months are 1–12; both ends included, in the player's own local time.
 */
export const CHRISTMAS = {
  from: { month: 12, day: 1 },
  to: { month: 12, day: 26 },
} as const;

/** The pause screen's Christmas choices: by the date, always, or never (the same three as Halloween's). */
export const CHRISTMAS_CHOICES = HALLOWEEN_CHOICES;
export type ChristmasChoice = HalloweenChoice;

/** Is `date` inside the Christmas window (1 – 26 December, any year)? */
export function isChristmasDate(date: Date): boolean {
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  return md >= CHRISTMAS.from.month * 100 + CHRISTMAS.from.day && md <= CHRISTMAS.to.month * 100 + CHRISTMAS.to.day;
}

/** Whether Christmas is on: the player's choice, or the calendar for 'auto'. */
export function christmasOn(choice: ChristmasChoice, now: Date = new Date()): boolean {
  return choice === 'on' || (choice === 'auto' && isChristmasDate(now));
}

/** The holiday the dogs dress up for right now, if any. Christmas wins if both are switched on. */
export type Season = 'halloween' | 'christmas';

export function activeSeason(choices: { halloween: HalloweenChoice; christmas: ChristmasChoice }, now: Date = new Date()): Season | null {
  if (christmasOn(choices.christmas, now)) return 'christmas';
  if (halloweenOn(choices.halloween, now)) return 'halloween';
  return null;
}
