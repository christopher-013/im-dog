import { MeshBasicMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { TV } from '../../config/world';
import { mulberry32 } from '../../utils/random';
import { SCENES as CHEF_SCENES } from './ChefShowdown';
import { sceneAt, type Scenes } from './draw';
import { SCENES as GEARBOTS_SCENES } from './Gearbots';
import { SCENES as HIGHWAY_SCENES } from './HighwayHero';
import { SCENES as VOYAGER_SCENES } from './StarVoyagers';
import { christmasShows, TvChannels, tvShows } from './TvChannels';
import { SCENES as WONDERFUL_SCENES } from './WonderfulTown';
import { HOME_RUN_AT, SCENES as SERIES_SCENES, WorldSeries } from './WorldSeries';

/**
 * A stand-in 2D context that accepts every drawing call and remembers anything a real one would choke on: numbers
 * that aren't finite, and negative radii (arcs, ellipses and radial gradients throw on those in browsers).
 */
function fakeContext(width: number, height: number) {
  const problems: string[] = [];
  const check = (name: string, args: unknown[]) => {
    if (args.some((a) => typeof a === 'number' && !Number.isFinite(a))) problems.push(`${name}(${args.join(', ')})`);
    const radii = name === 'arc' ? [args[2]] : name === 'ellipse' ? [args[2], args[3]] : name === 'createRadialGradient' ? [args[2], args[5]] : [];
    if (radii.some((r) => typeof r === 'number' && r < 0)) problems.push(`${name} with a negative radius (${args.join(', ')})`);
  };
  const gradient = { addColorStop: (offset: number) => { if (!(offset >= 0 && offset <= 1)) problems.push(`colour stop ${offset}`); } };
  const state: Record<string, unknown> = { canvas: { width, height } };
  const ctx = new Proxy(state, {
    get(target, key: string) {
      if (key in target) return target[key];
      if (key === 'measureText') return (text: string) => ({ width: text.length * 9 });
      if (key === 'createLinearGradient' || key === 'createRadialGradient') {
        return (...args: unknown[]) => {
          check(key, args);
          return gradient;
        };
      }
      return (...args: unknown[]) => check(key, args);
    },
    set(target, key: string, value) {
      target[key] = value;
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, problems };
}

const screens = () => [new MeshBasicMaterial(), new MeshBasicMaterial(), new MeshBasicMaterial()];

describe('The TVs (four shows, three sets)', () => {
  for (const [name, scenes] of [['GEARBOTS', GEARBOTS_SCENES], ['HIGHWAY HERO', HIGHWAY_SCENES], ['CHEF SHOWDOWN', CHEF_SCENES], ['STAR VOYAGERS', VOYAGER_SCENES]] as const) {
    it(`runs ${name}'s scenes back to back, and loops`, () => {
      const s = scenes as Scenes<string>;
      expect(s[0]!.from).toBe(0);
      for (let i = 1; i < s.length; i++) expect(s[i]!.from).toBe(s[i - 1]!.to);
      const loop = s.at(-1)!.to;
      expect(sceneAt(s, loop + 0.25)).toMatchObject({ name: s[0]!.name, t: 0.25 });
    });
  }

  it('draws every show, all the way through, without a single bad number', () => {
    for (const show of tvShows()) {
      const { ctx, problems } = fakeContext(TV.width, TV.height);
      for (let time = 0; time < show.loop; time += 1 / 24) show.draw(ctx, TV.width, TV.height, time);
      expect(problems.slice(0, 5), show.name).toEqual([]);
    }
  });

  it('gives each show its own channel number and a name', () => {
    const shows = tvShows();
    expect(new Set(shows.map((s) => s.channel)).size).toBe(shows.length);
    expect(shows.map((s) => s.name)).toEqual(['GEARBOTS', 'HIGHWAY HERO', 'CHEF SHOWDOWN', 'STAR VOYAGERS']);
  });

  it('puts a different show on each TV, and every so often one changes channel or two swap, never onto the same one', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      // (The World Series special is left out here: it puts the same broadcast on all three.)
      const tv = new TvChannels(screens(), mulberry32(seed), tvShows(), { ...TV, special: { firstAfter: [1e9, 1e9], every: [1e9, 1e9] } } as unknown as typeof TV);
      const seen = [new Set<string>(), new Set<string>(), new Set<string>()];
      let lineup = tv.onAir.map((s) => s.name).join();
      let swaps = 0;
      for (let t = 0; t < 600; t += 1 / 30) {
        tv.update(1 / 30);
        const names = tv.onAir.map((s) => s.name);
        expect(new Set(names).size, `seed ${seed} at ${t.toFixed(1)}s`).toBe(3);
        names.forEach((n, i) => seen[i]!.add(n));
        if (names.join() !== lineup) swaps++;
        lineup = names.join();
      }
      // Swaps come every 18–40 s: roughly 15–33 in ten minutes.
      expect(swaps).toBeGreaterThanOrEqual(600 / TV.switchEvery[1] - 1);
      expect(swaps).toBeLessThanOrEqual(600 / TV.switchEvery[0] + 1);
      // Over ten minutes, every TV shows every show (or all but one), and all four are on somewhere.
      for (const s of seen) expect(s.size, `seed ${seed}`).toBeGreaterThanOrEqual(3);
      expect(new Set(seen.flatMap((s) => [...s])).size, `seed ${seed}`).toBe(4);
    }
  });

  it('pauses with the game: no channel changes while paused', () => {
    const tv = new TvChannels(screens(), mulberry32(9));
    const lineup = tv.onAir.map((s) => s.name).join();
    for (let i = 0; i < 10_000; i++) tv.update(0);
    expect(tv.onAir.map((s) => s.name).join()).toBe(lineup);
  });

  it("only redraws the TVs in view: one out of view costs nothing, and redraws the moment it's back", () => {
    const tv = new TvChannels(screens(), mulberry32(4));
    const step = 1 / 60;
    const run = (seconds: number) => {
      const before = tv.redraws;
      for (let t = 0; t < seconds; t += step) tv.update(step);
      return tv.redraws - before;
    };
    // All three in view: a dozen pictures a second each.
    expect(run(2)).toBeGreaterThanOrEqual(3 * TV.fps * 2 - 3);
    // Only one in view: only it redraws.
    tv.inView[0] = false;
    tv.inView[2] = false;
    expect(run(2)).toBeLessThanOrEqual(TV.fps * 2 + 1);
    // None in view (Moke in the backyard, say): nothing at all; the shows' clocks still run.
    tv.inView[1] = false;
    expect(run(5)).toBe(0);
    // Back in view: drawn on the very next frame.
    tv.inView[0] = true;
    expect(run(step)).toBe(1);
  });

  it('starts differently each time (the lineup is shuffled)', () => {
    const lineups = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) lineups.add(new TvChannels(screens(), mulberry32(seed)).onAir.map((s) => s.name).join());
    expect(lineups.size).toBeGreaterThan(2);
  });
});

describe('Watch TV', () => {
  it('knows which show each TV is on', () => {
    const tv = new TvChannels(screens(), mulberry32(3));
    for (let i = 0; i < 3; i++) expect(tv.showOn(i)).toBe(tv.onAir[i]);
  });
});

/** The TV options with the special broadcast's timing replaced (seconds). */
const withSpecial = (firstAfter: number, every: number) =>
  ({ ...TV, special: { firstAfter: [firstAfter, firstAfter], every: [every, every] } }) as unknown as typeof TV;

describe('The special broadcast (the World Series)', () => {
  it('runs its scenes back to back, with the home run inside the ball\'s flight', () => {
    for (let i = 1; i < SERIES_SCENES.length; i++) expect(SERIES_SCENES[i]!.from).toBe(SERIES_SCENES[i - 1]!.to);
    const flight = SERIES_SCENES.find((s) => s.name === 'flight')!;
    expect(HOME_RUN_AT).toBeGreaterThan(flight.from);
    expect(HOME_RUN_AT).toBeLessThan(flight.to);
    const show = new WorldSeries();
    expect(show.loop).toBe(SERIES_SCENES.at(-1)!.to);
    expect(show.osd).toBe('LIVE');
  });

  it('draws the whole broadcast without a single bad number', () => {
    const show = new WorldSeries();
    const { ctx, problems } = fakeContext(TV.width, TV.height);
    for (let time = 0; time < show.loop; time += 1 / 24) show.draw(ctx, TV.width, TV.height, time);
    // And right at the edges of every scene, where eases start and stop.
    for (const scene of SERIES_SCENES) for (const t of [scene.from, scene.to - 1e-6]) show.draw(ctx, TV.width, TV.height, t);
    expect(problems.slice(0, 5)).toEqual([]);
  });

  it('cuts in on every TV at the same moment, all on the same broadcast, and no channel-hopping while it is on', () => {
    for (const seed of [1, 2, 3]) {
      const tv = new TvChannels(screens(), mulberry32(seed), tvShows(), withSpecial(30, 1e9));
      let t = 0;
      while (!tv.specialOn && t < 60) {
        const before = tv.onAir.filter((s) => s === tv.specialShow).length;
        expect(before).toBe(0); // never partly on: all or nothing
        tv.update(1 / 30);
        t += 1 / 30;
      }
      expect(tv.specialOn).toBe(true);
      expect(t).toBeCloseTo(30, 0);
      expect(tv.onAir.every((s) => s === tv.specialShow)).toBe(true);
      expect(tv.specialShow.name).toBe('WORLD SERIES');
      // All the way through, every TV stays on it.
      for (let i = 0; i < (HOME_RUN_AT + 5) * 30; i++) {
        tv.update(1 / 30);
        expect(tv.onAir.every((s) => s === tv.specialShow), `seed ${seed}`).toBe(true);
      }
    }
  });

  it('fires the home-run moment exactly once per broadcast, when the ball clears the wall', () => {
    const tv = new TvChannels(screens(), mulberry32(4), tvShows(), withSpecial(1e9, 1e9));
    const hits: number[] = [];
    let t = 0;
    tv.onHomeRun = () => hits.push(t);
    tv.startSpecial();
    expect(tv.homeRunToCome).toBe(true);
    for (let i = 0; i < (tv.specialShow.loop + 5) * 30; i++) {
      t += 1 / 30;
      tv.update(1 / 30);
      if (t < HOME_RUN_AT - 1 / 30) expect(tv.homeRunToCome).toBe(true);
    }
    expect(hits).toHaveLength(1);
    expect(hits[0]!).toBeGreaterThanOrEqual(HOME_RUN_AT);
    expect(hits[0]!).toBeLessThan(HOME_RUN_AT + 1 / 30 + 1e-9);
    expect(tv.homeRunToCome).toBe(false);
    // A later broadcast has its own home run (once again).
    tv.startSpecial();
    for (let i = 0; i < (tv.specialShow.loop + 1) * 30; i++) tv.update(1 / 30);
    expect(hits).toHaveLength(2);
  });

  it('pauses with the game: no home run while paused', () => {
    const tv = new TvChannels(screens(), mulberry32(5), tvShows(), withSpecial(1e9, 1e9));
    let hits = 0;
    tv.onHomeRun = () => hits++;
    tv.startSpecial();
    for (let i = 0; i < 10_000; i++) tv.update(0);
    expect(hits).toBe(0);
    expect(tv.specialOn).toBe(true);
  });

  it('goes back to the regular shows when it ends, each TV to the one it was on, and comes round again later', () => {
    for (const seed of [6, 7, 8]) {
      const tv = new TvChannels(screens(), mulberry32(seed), tvShows(), withSpecial(1e9, 400));
      for (let i = 0; i < 20 * 30; i++) tv.update(1 / 30);
      const lineup = tv.onAir.map((s) => s.name);
      expect(new Set(lineup).size).toBe(3);
      tv.startSpecial();
      let t = 0;
      while (tv.specialOn && t < 60) {
        tv.update(1 / 30);
        t += 1 / 30;
      }
      expect(tv.specialOn).toBe(false);
      expect(t).toBeCloseTo(tv.specialShow.loop, 0);
      expect(tv.onAir.map((s) => s.name), `seed ${seed}`).toEqual(lineup);
      // The next one is `every` later (400 s here).
      let wait = 0;
      while (!tv.specialOn && wait < 1000) {
        tv.update(1 / 30);
        wait += 1 / 30;
      }
      expect(wait).toBeCloseTo(400, 0);
    }
  });

  it('comes on by itself in a real session: first within its window, never overlapping itself', () => {
    const [firstMin, firstMax] = TV.special.firstAfter;
    for (const seed of [11, 12, 13, 14]) {
      const tv = new TvChannels(screens(), mulberry32(seed));
      let t = 0;
      while (!tv.specialOn && t < firstMax + 5) {
        tv.update(1 / 30);
        t += 1 / 30;
      }
      expect(t, `seed ${seed}`).toBeGreaterThanOrEqual(firstMin - 1 / 30);
      expect(t, `seed ${seed}`).toBeLessThanOrEqual(firstMax + 1 / 30);
    }
  });
});

describe('the Christmas movie (D38)', () => {
  it('runs its scenes back to back, loops, and draws every frame without a bad number', () => {
    const s = WONDERFUL_SCENES as Scenes<string>;
    expect(s[0]!.from).toBe(0);
    for (let i = 1; i < s.length; i++) expect(s[i]!.from).toBe(s[i - 1]!.to);
    for (const show of christmasShows()) {
      const { ctx, problems } = fakeContext(TV.width, TV.height);
      for (let time = 0; time < show.loop; time += 1 / 24) show.draw(ctx, TV.width, TV.height, time);
      expect(problems.slice(0, 5), show.name).toEqual([]);
      expect(tvShows().map((r) => r.channel)).not.toContain(show.channel);
    }
  });

  it('is on the air only at Christmas, and then always on one TV: it goes straight to one, moves between them, and goes when it ends', () => {
    const quiet = { ...TV, special: { firstAfter: [1e9, 1e9], every: [1e9, 1e9] } } as unknown as typeof TV;
    const tv = new TvChannels(screens(), mulberry32(7), tvShows(), quiet);
    const movie = christmasShows()[0]!.name;
    for (let t = 0; t < 300; t += 1 / 30) { tv.update(1 / 30); expect(tv.onAir.map((s) => s.name)).not.toContain(movie); }
    tv.setChristmas(true);
    expect(tv.onAir.map((s) => s.name)).toContain(movie);
    const tvsShowingIt = new Set<number>();
    for (let t = 0; t < 1800; t += 1 / 30) {
      tv.update(1 / 30);
      const names = tv.onAir.map((s) => s.name);
      expect(new Set(names).size).toBe(3);
      expect(names).toContain(movie); // never off the air at Christmas
      tvsShowingIt.add(names.indexOf(movie));
    }
    expect(tvsShowingIt.size).toBeGreaterThan(1); // it's channel-hopped from TV to TV like the others
    tv.setChristmas(false);
    expect(tv.onAir.map((s) => s.name)).not.toContain(movie);
    for (let t = 0; t < 300; t += 1 / 30) { tv.update(1 / 30); expect(tv.onAir.map((s) => s.name)).not.toContain(movie); }
  });
});
