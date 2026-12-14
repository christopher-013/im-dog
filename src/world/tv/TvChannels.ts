import { CanvasTexture, LinearFilter, SRGBColorSpace, type MeshBasicMaterial } from 'three';
import { TV } from '../../config/world';
import { ChefShowdown } from './ChefShowdown';
import { crt, type TvShow } from './draw';
import { Gearbots } from './Gearbots';
import { HighwayHero } from './HighwayHero';
import { StarVoyagers } from './StarVoyagers';
import { WonderfulTown } from './WonderfulTown';
import { HOME_RUN_AT, WorldSeries } from './WorldSeries';

/** Every show on the air. */
export function tvShows(): TvShow[] {
  return [new Gearbots(), new HighwayHero(), new ChefShowdown(), new StarVoyagers()];
}

/** On only at Christmas (D38): the black-and-white classic. */
export function christmasShows(): TvShow[] {
  return [new WonderfulTown()];
}

interface Screen {
  readonly material: MeshBasicMaterial;
  readonly ctx: CanvasRenderingContext2D | null;
  readonly texture: CanvasTexture | null;
  /** Which show it's on (an index into `shows`). */
  show: number;
  /** Seconds left of static (changing channel), and of the channel number in the corner. */
  static: number;
  osd: number;
  sinceFrame: number;
  /** The sharper picture for a close-up (made the first time it's needed), and whether it's showing. */
  detail: { readonly ctx: CanvasRenderingContext2D; readonly texture: CanvasTexture } | null;
  detailed: boolean;
}

/**
 * The house's TVs, each on a different show: every so often two of them swap channels (a burst of static, then the
 * channel number in the corner, like an old set). The shows are broadcasts: each runs on its own clock whether or
 * not a TV is showing it, so flicking over lands in the middle of it. Each TV draws onto its own small canvas, a
 * dozen times a second (`TV`), on its own material. Without a DOM (unit tests) the channels still change; the
 * screens just stay dark.
 *
 * Now and then a special broadcast (the World Series) cuts in on every TV at once, all showing the same moment; when
 * it's over, each goes back to the show it was on. `onHomeRun` fires at its big moment.
 */
export class TvChannels {
  private readonly screens: Screen[];
  private readonly clocks: number[];
  private switchIn: number;
  /** The special broadcast: on (how far into it, and whether the home run's been hit), or not. */
  private special: { time: number; homeRun: boolean } | null = null;
  private specialIn: number;
  /** Called once per special broadcast, the moment the home run's hit. */
  onHomeRun: (() => void) | null = null;
  /** The TV being shown close up (drawn sharper), or null. */
  private detailIndex: number | null = null;
  /**
   * Per TV (in the order of the materials): is its screen in the camera's view? One that isn't skips its redraws and
   * texture uploads (the shows run on their own clocks, so it shows the right moment as soon as it's back in view).
   * Set each frame by the game; all true until then.
   */
  readonly inView: boolean[];
  /** Pictures drawn so far (tests, debug). */
  redraws = 0;
  /** Every show: the regular ones, then the Christmas ones (on the air only while `christmas`). */
  private readonly all: readonly TvShow[];
  private christmas = false;

  constructor(
    materials: readonly MeshBasicMaterial[],
    private readonly random: () => number = Math.random,
    readonly shows: readonly TvShow[] = tvShows(),
    private readonly options = TV,
    readonly specialShow: TvShow = new WorldSeries(),
    private readonly homeRunAt = HOME_RUN_AT,
    readonly holidayShows: readonly TvShow[] = christmasShows(),
  ) {
    this.all = [...shows, ...holidayShows];
    // Each show starts somewhere different; each TV on a different (regular) show.
    this.clocks = this.all.map((show) => random() * show.loop);
    const order = shows.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    this.screens = materials.map((material, i) => this.createScreen(material, order[i % order.length]!, i / (materials.length * options.fps)));
    this.inView = materials.map(() => true);
    this.switchIn = this.nextSwitch();
    this.specialIn = this.between(options.special.firstAfter);
    for (const screen of this.screens) this.draw(screen);
  }

  /** The special broadcast is on every TV right now. */
  get specialOn(): boolean {
    return this.special !== null;
  }

  /** It's on, and the home run hasn't happened yet. */
  get homeRunToCome(): boolean {
    return this.special !== null && !this.special.homeRun;
  }

  /** Cuts in with the special broadcast on every TV, from the top (the timer, or `imdog.room.tv.startSpecial()`). */
  startSpecial(): void {
    this.special = { time: 0, homeRun: false };
    for (const screen of this.screens) this.flick(screen);
  }

  /**
   * Draws TV `index` (in the order of the materials) `TV.detailScale` times sharper while the camera's close up on it
   * (Moke watching the game); null puts every TV back to its usual picture. Only one at a time.
   */
  setDetail(index: number | null): void {
    if (index === this.detailIndex) return;
    this.detailIndex = index;
    this.screens.forEach((screen, i) => {
      const want = i === index;
      if (want && !screen.detail) screen.detail = this.createDetail();
      screen.detailed = want && screen.detail !== null;
      const map = screen.detailed ? screen.detail!.texture : screen.texture;
      if (map && screen.material.map !== map) screen.material.map = map;
      screen.sinceFrame = 1; // redraw now
    });
  }

  /** The TV drawn sharper right now (tests, debug). */
  get detail(): number | null {
    return this.detailIndex;
  }

  /** Which show each TV is on, in the order of the materials. */
  get onAir(): readonly TvShow[] {
    return this.screens.map((s) => (this.special ? this.specialShow : this.all[s.show]!));
  }

  /** Each rendered frame (dt 0 while paused: the shows, and the channel-hopping, pause with the game). */
  update(dt: number): void {
    if (dt <= 0) return;
    for (let i = 0; i < this.clocks.length; i++) this.clocks[i] = (this.clocks[i]! + dt) % this.all[i]!.loop;
    const special = this.special;
    if (special) {
      special.time += dt;
      if (!special.homeRun && special.time >= this.homeRunAt) {
        special.homeRun = true;
        this.onHomeRun?.();
      }
      if (special.time >= this.specialShow.loop) this.endSpecial();
    } else {
      this.switchIn -= dt;
      if (this.switchIn <= 0) {
        this.switchChannels();
        this.switchIn = this.nextSwitch();
      }
      this.specialIn -= dt;
      if (this.specialIn <= 0) this.startSpecial();
    }
    const frame = 1 / this.options.fps;
    this.screens.forEach((screen, i) => {
      screen.static = Math.max(0, screen.static - dt);
      screen.osd = Math.max(0, screen.osd - dt);
      screen.sinceFrame += dt;
      // Out of view: no drawing or uploading (it's due as soon as it's back in view).
      if (screen.sinceFrame < frame || !this.inView[i]) return;
      screen.sinceFrame %= frame;
      this.draw(screen);
    });
  }

  /** Which show TV `index` is on right now. */
  showOn(index: number): TvShow | null {
    const screen = this.screens[index];
    return screen ? (this.special ? this.specialShow : this.all[screen.show]!) : null;
  }

  dispose(): void {
    for (const screen of this.screens) {
      screen.texture?.dispose();
      screen.detail?.texture.dispose();
    }
  }

  /**
   * A channel change: with a show that's on no TV (four shows, three sets), half the time one TV changes over to it;
   * otherwise two TVs swap. Either way they're all still on different shows.
   */
  /**
   * Christmas on or off (D38): its movie goes on the air (one TV switches straight over to it, so it's easy to find,
   * and from then on it's always on one of the TVs, moving between them), or comes off it (a TV showing it changes to
   * a regular show).
   */
  setChristmas(on: boolean): void {
    if (on === this.christmas) return;
    this.christmas = on;
    const holiday = this.holidayShows.map((_, i) => this.shows.length + i);
    if (on && holiday.length > 0 && this.screens.length > 0) {
      const screen = this.screens[Math.floor(this.random() * this.screens.length)]!;
      screen.show = holiday[Math.floor(this.random() * holiday.length)]!;
      this.flick(screen);
    } else if (!on) {
      for (const screen of this.screens) {
        if (!holiday.includes(screen.show)) continue;
        const free = this.airing().filter((i) => !this.screens.some((s) => s.show === i));
        screen.show = free[0] ?? 0;
        this.flick(screen);
      }
    }
  }

  /** The shows on the air now: the regular ones, and at Christmas its movie too. */
  private airing(): number[] {
    return this.all.map((_, i) => i).filter((i) => i < this.shows.length || this.christmas);
  }

  private switchChannels(): void {
    const offAir = this.airing().filter((i) => !this.screens.some((s) => s.show === i));
    if (offAir.length > 0 && (this.screens.length < 2 || this.random() < 0.5)) {
      const screen = this.screens[Math.floor(this.random() * this.screens.length)]!;
      const was = screen.show;
      screen.show = offAir[Math.floor(this.random() * offAir.length)]!;
      this.flick(screen);
      this.keepHolidayOn(screen, was);
      return;
    }
    if (this.screens.length < 2) return;
    const a = Math.floor(this.random() * this.screens.length);
    const b = (a + 1 + Math.floor(this.random() * (this.screens.length - 1))) % this.screens.length;
    const first = this.screens[a]!;
    const second = this.screens[b]!;
    [first.show, second.show] = [second.show, first.show];
    this.flick(first);
    this.flick(second);
  }

  /**
   * At Christmas its movie never leaves the air (owner, 2026-12-14: "appear more frequently"): changed off one TV,
   * it moves over to another, so there's always one TV showing it.
   */
  private keepHolidayOn(changed: Screen, was: number): void {
    if (!this.christmas || was < this.shows.length || this.screens.some((s) => s.show >= this.shows.length)) return;
    const others = this.screens.filter((s) => s !== changed);
    if (others.length === 0) return;
    const screen = others[Math.floor(this.random() * others.length)]!;
    screen.show = was;
    this.flick(screen);
  }

  /** Back to the regular shows, each TV to the one it was on. */
  private endSpecial(): void {
    this.special = null;
    this.specialIn = this.between(this.options.special.every);
    this.switchIn = this.nextSwitch();
    for (const screen of this.screens) this.flick(screen);
  }

  /** A channel change on `screen`: snow, then the channel in the corner. */
  private flick(screen: Screen): void {
    screen.static = this.options.staticTime;
    screen.osd = this.options.staticTime + this.options.osdTime;
    screen.sinceFrame = 1;
  }

  private nextSwitch(): number {
    return this.between(this.options.switchEvery);
  }

  private between([min, max]: readonly [number, number]): number {
    return min + this.random() * (max - min);
  }

  private createScreen(material: MeshBasicMaterial, show: number, stagger: number): Screen {
    const screen: Screen = { material, ctx: null, texture: null, show, static: 0, osd: this.options.osdTime, sinceFrame: stagger, detail: null, detailed: false };
    if (typeof document === 'undefined') return screen;
    const canvas = document.createElement('canvas');
    canvas.width = this.options.width;
    canvas.height = this.options.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return screen;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    // Redrawn a dozen times a second: no mipmaps to rebuild each time.
    texture.generateMipmaps = false;
    texture.minFilter = LinearFilter;
    material.map = texture;
    material.color.set('#ffffff');
    material.needsUpdate = true;
    return { ...screen, ctx, texture };
  }

  /** A canvas `detailScale` times the usual size, for a close-up. Null without a DOM. */
  private createDetail(): Screen['detail'] {
    if (typeof document === 'undefined') return null;
    const k = this.options.detailScale;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(this.options.width * k);
    canvas.height = Math.round(this.options.height * k);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = LinearFilter;
    return { ctx, texture };
  }

  private draw(screen: Screen): void {
    this.redraws++;
    // Close up, the sharp canvas: the same drawing, scaled up (the shows are drawn as shapes, so they stay crisp).
    const sharp = screen.detailed ? screen.detail : null;
    const ctx = sharp?.ctx ?? screen.ctx;
    const texture = sharp?.texture ?? screen.texture;
    if (!ctx || !texture) return;
    if (sharp) ctx.setTransform(this.options.detailScale, 0, 0, this.options.detailScale, 0, 0);
    const { width: W, height: H } = this.options;
    const show = this.special ? this.specialShow : this.all[screen.show]!;
    if (screen.static > 0) snow(ctx, W, H);
    else show.draw(ctx, W, H, this.special ? this.special.time : this.clocks[screen.show]!);
    crt(ctx, W, H);
    if (screen.osd > 0) channelNumber(ctx, W, show.osd ?? `CH ${String(show.channel).padStart(2, '0')}`);
    texture.needsUpdate = true;
  }
}

/** Between channels: snow, and a band rolling up the picture. */
function snow(ctx: CanvasRenderingContext2D, W: number, H: number): void {
  ctx.fillStyle = '#16161a';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) {
    const v = 90 + Math.floor(Math.random() * 165);
    ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
    ctx.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 3, 2);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(0, Math.random() * H, W, 18);
}

/** The channel ("CH 07", or LIVE), green, top right, like an old set's on-screen display. */
function channelNumber(ctx: CanvasRenderingContext2D, W: number, text: string): void {
  ctx.save();
  ctx.font = 'bold 26px "Courier New", monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillText(text, W - 14, 14);
  ctx.fillStyle = '#46ff6a';
  ctx.fillText(text, W - 16, 12);
  ctx.restore();
}
