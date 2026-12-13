import { describe, expect, it } from 'vitest';
import { activeSeason, christmasOn, halloweenOn, isChristmasDate, isHalloweenDate } from './seasons';

describe('Halloween by the calendar (D30)', () => {
  it('is on from 17 October to 1 November, both included, any year', () => {
    expect(isHalloweenDate(new Date(2026, 9, 16, 23, 59))).toBe(false);
    expect(isHalloweenDate(new Date(2026, 9, 17, 0, 0))).toBe(true);
    expect(isHalloweenDate(new Date(2026, 9, 31, 20))).toBe(true);
    expect(isHalloweenDate(new Date(2027, 10, 1, 23, 59))).toBe(true);
    expect(isHalloweenDate(new Date(2027, 10, 2, 0, 0))).toBe(false);
    expect(isHalloweenDate(new Date(2026, 6, 4))).toBe(false);
  });

  it('follows the setting: auto by the date, or always on, or always off', () => {
    const july = new Date(2026, 6, 4), halloween = new Date(2026, 9, 31);
    expect(halloweenOn('auto', july)).toBe(false);
    expect(halloweenOn('auto', halloween)).toBe(true);
    expect(halloweenOn('on', july)).toBe(true);
    expect(halloweenOn('off', halloween)).toBe(false);
  });
});

describe('Christmas by the calendar (D38)', () => {
  it('is on from 1 December to 26 December, both included, any year', () => {
    expect(isChristmasDate(new Date(2026, 10, 30, 23, 59))).toBe(false);
    expect(isChristmasDate(new Date(2026, 11, 1, 0, 0))).toBe(true);
    expect(isChristmasDate(new Date(2026, 11, 25, 9))).toBe(true);
    expect(isChristmasDate(new Date(2027, 11, 26, 23, 59))).toBe(true);
    expect(isChristmasDate(new Date(2027, 11, 27, 0, 0))).toBe(false);
    expect(isChristmasDate(new Date(2026, 6, 4))).toBe(false);
  });

  it('follows its setting, and decides which holiday the dogs dress up for', () => {
    const july = new Date(2026, 6, 4), xmas = new Date(2026, 11, 20), halloween = new Date(2026, 9, 31);
    expect(christmasOn('auto', july)).toBe(false);
    expect(christmasOn('auto', xmas)).toBe(true);
    expect(christmasOn('on', july)).toBe(true);
    expect(christmasOn('off', xmas)).toBe(false);
    expect(activeSeason({ halloween: 'auto', christmas: 'auto' }, xmas)).toBe('christmas');
    expect(activeSeason({ halloween: 'auto', christmas: 'auto' }, halloween)).toBe('halloween');
    expect(activeSeason({ halloween: 'auto', christmas: 'auto' }, july)).toBeNull();
    // Both switched on: Christmas wins.
    expect(activeSeason({ halloween: 'on', christmas: 'on' }, july)).toBe('christmas');
  });
});
