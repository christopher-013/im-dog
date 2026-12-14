import { ease, sceneAt, type Scenes, type TvShow } from './draw';

/**
 * "A WONDERFUL TOWN", a black-and-white Christmas classic (owner, 2026-12-14: "a black and white movie that looks like
 * It's a Wonderful Life"; D38; on the TVs only during Christmas). An original homage in the style of a 1940s
 * holiday film: an ornate title card, a snowy small-town main street at night with a man in a long coat and hat
 * running through the snow shouting "Merry Christmas!", a lonely moment on a bridge, home to his family round the tree
 * as a little bell rings on it, and THE END. None of the film's title, names, town or lines: original words only.
 * Drawn in greys, with film grain, a flickering exposure, scratches and a vignette, letterboxed to the old 4:3 frame.
 */

type SceneName = 'title' | 'street' | 'bridge' | 'home' | 'end';

export const SCENES: Scenes<SceneName> = [
  { name: 'title', from: 0, to: 4 },
  { name: 'street', from: 4, to: 11 },
  { name: 'bridge', from: 11, to: 15.5 },
  { name: 'home', from: 15.5, to: 22.5 },
  { name: 'end', from: 22.5, to: 25.5 },
];

/** Greys, by how light (0 black … 1 white). */
const g = (v: number) => {
  const c = Math.round(Math.max(0, Math.min(1, v)) * 255);
  return `rgb(${c},${c},${c})`;
};

/** A fixed scatter (0..1) for snow, windows and grain. */
const rnd = (i: number, n: number) => {
  const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export class WonderfulTown implements TvShow {
  readonly name = 'A WONDERFUL TOWN';
  readonly channel = 4;
  readonly loop = SCENES[SCENES.length - 1]!.to;

  draw(ctx: CanvasRenderingContext2D, W: number, H: number, time: number): void {
    const { name, t, k } = sceneAt(SCENES, time);
    // The old 4:3 picture in the middle of the wide screen.
    const fw = Math.round(H * (4 / 3)), fx = Math.round((W - fw) / 2);
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); ctx.rect(fx, 0, fw, H); ctx.clip();
    ctx.translate(fx, 0);
    switch (name) {
      case 'title': this.title(ctx, fw, H, t); break;
      case 'street': this.street(ctx, fw, H, t, k); break;
      case 'bridge': this.bridge(ctx, fw, H, t); break;
      case 'home': this.home(ctx, fw, H, t); break;
      case 'end': this.end(ctx, fw, H, t); break;
    }
    film(ctx, fw, H, time);
    ctx.restore();
  }

  private title(ctx: CanvasRenderingContext2D, W: number, H: number, t: number): void {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, g(0.08)); sky.addColorStop(1, g(0.28));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    snow(ctx, W, H, t, 60, 0.9);
    const fade = Math.min(1, t / 0.8);
    ctx.globalAlpha = fade;
    // An ornate frame and the title, in a period serif.
    ctx.strokeStyle = g(0.85); ctx.lineWidth = 2;
    ctx.strokeRect(W * 0.12, H * 0.22, W * 0.76, H * 0.5);
    ctx.lineWidth = 1;
    ctx.strokeRect(W * 0.14, H * 0.25, W * 0.72, H * 0.44);
    ctx.fillStyle = g(0.95);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `italic ${Math.round(H * 0.07)}px Georgia, "Times New Roman", serif`;
    ctx.fillText('a holiday picture', W / 2, H * 0.32);
    ctx.font = `bold ${Math.round(H * 0.12)}px Georgia, "Times New Roman", serif`;
    ctx.fillText('A WONDERFUL', W / 2, H * 0.45, W * 0.68);
    ctx.fillText('TOWN', W / 2, H * 0.58, W * 0.68);
    ctx.font = `${Math.round(H * 0.045)}px Georgia, serif`;
    ctx.fillText('✦  MCMXLVI  ✦', W / 2, H * 0.78);
    ctx.globalAlpha = 1;
  }

  /** Main street at night: shop fronts with lit windows, lamp posts, a banner, snow; a man runs through it, waving. */
  private street(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, k: number): void {
    const horizon = H * 0.55;
    ctx.fillStyle = g(0.12); ctx.fillRect(0, 0, W, horizon);
    // The shops on either side of the street, receding.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const depth = i / 5, scale = 1 - depth * 0.75;
        const w = W * 0.16 * scale, h = H * (0.42 + 0.1 * rnd(i, side)) * scale;
        const x = W / 2 + side * (W * 0.06 + W * 0.42 * (1 - depth)) - (side < 0 ? w : 0) * 0;
        const left = side < 0 ? x - w : x;
        ctx.fillStyle = g(0.2 + 0.08 * rnd(i, side + 3));
        ctx.fillRect(left, horizon - h, w, h + H * 0.06 * scale);
        // Lit windows.
        ctx.fillStyle = g(0.78);
        for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
          if (rnd(i * 4 + r * 2 + c, side + 7) < 0.25) continue;
          ctx.fillRect(left + w * (0.15 + c * 0.45), horizon - h + h * (0.2 + r * 0.32), w * 0.3, h * 0.18);
        }
      }
    }
    // The street, white with snow, and two lamp posts with glowing globes.
    const road = ctx.createLinearGradient(0, horizon, 0, H);
    road.addColorStop(0, g(0.55)); road.addColorStop(1, g(0.9));
    ctx.fillStyle = road; ctx.fillRect(0, horizon, W, H - horizon);
    for (const x of [W * 0.2, W * 0.8]) {
      ctx.fillStyle = g(0.1); ctx.fillRect(x - 2, H * 0.3, 4, H * 0.45);
      const glow = ctx.createRadialGradient(x, H * 0.3, 1, x, H * 0.3, H * 0.12);
      glow.addColorStop(0, g(1)); glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, H * 0.3, H * 0.12, 0, Math.PI * 2); ctx.fill();
    }
    // A banner across the street.
    ctx.strokeStyle = g(0.15); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(W * 0.22, H * 0.2); ctx.quadraticCurveTo(W / 2, H * 0.26, W * 0.78, H * 0.2); ctx.stroke();
    ctx.fillStyle = g(0.85); ctx.fillRect(W * 0.32, H * 0.2, W * 0.36, H * 0.08);
    ctx.fillStyle = g(0.1); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(H * 0.05)}px Georgia, serif`;
    ctx.fillText('MERRY CHRISTMAS', W / 2, H * 0.24, W * 0.34);
    snow(ctx, W, H, t, 70, 1.1);
    // The man, running toward us down the middle of the street, arms flung out.
    const s = 0.5 + 0.55 * ease(k);
    const x = W / 2 + Math.sin(t * 1.5) * W * 0.05, y = horizon + (H - horizon) * 0.55 * ease(k) + H * 0.05;
    runner(ctx, x, y, H * 0.42 * s, t);
    if (t > 2) subtitle(ctx, W, H, '"Merry Christmas, everybody! Merry Christmas!"');
  }

  /** A lonely moment on the bridge in the snow: the man at the railing, the dark river below. */
  private bridge(ctx: CanvasRenderingContext2D, W: number, H: number, t: number): void {
    // A pale night sky behind him (so his dark coat and hat stand out against it), the dark river below.
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    sky.addColorStop(0, g(0.16)); sky.addColorStop(1, g(0.42));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.62);
    ctx.fillStyle = g(0.05); ctx.fillRect(0, H * 0.62, W, H * 0.38);
    // Ripples on the river.
    ctx.strokeStyle = g(0.25); ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const y = H * (0.68 + i * 0.04), off = (t * 12 + i * 23) % W;
      ctx.beginPath(); ctx.moveTo(off - 30, y); ctx.lineTo(off, y); ctx.stroke();
    }
    // The railing, posts and a snowy top, across the frame.
    ctx.fillStyle = g(0.35); ctx.fillRect(0, H * 0.5, W, H * 0.03);
    ctx.fillStyle = g(0.85); ctx.fillRect(0, H * 0.49, W, H * 0.012);
    for (let x = 0; x < W; x += W / 9) { ctx.fillStyle = g(0.3); ctx.fillRect(x, H * 0.5, 4, H * 0.14); }
    ctx.fillStyle = g(0.4); ctx.fillRect(0, H * 0.62, W, 3);
    // The man at the railing, from behind, hat and long coat, looking down.
    const x = W * 0.55, y = H * 0.66, h = H * 0.42;
    ctx.fillStyle = g(0.06);
    ctx.beginPath(); ctx.moveTo(x - h * 0.16, y); ctx.lineTo(x - h * 0.12, y - h * 0.62); ctx.lineTo(x + h * 0.12, y - h * 0.62); ctx.lineTo(x + h * 0.16, y); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - h * 0.7, h * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - h * 0.13, y - h * 0.78, h * 0.26, h * 0.025);
    ctx.fillRect(x - h * 0.07, y - h * 0.86, h * 0.14, h * 0.09);
    snow(ctx, W, H, t, 80, 1.2);
    if (t > 1) subtitle(ctx, W, H, '"Please... I want to go home again."');
  }

  /** Home: the family round the tree, children in front; a little bell on a branch swings and rings. */
  private home(ctx: CanvasRenderingContext2D, W: number, H: number, t: number): void {
    const wall = ctx.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, g(0.42)); wall.addColorStop(1, g(0.62));
    ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = g(0.3); ctx.fillRect(0, H * 0.78, W, H * 0.22);
    // A window with snow falling past it.
    ctx.fillStyle = g(0.15); ctx.fillRect(W * 0.06, H * 0.15, W * 0.22, H * 0.36);
    ctx.save(); ctx.beginPath(); ctx.rect(W * 0.06, H * 0.15, W * 0.22, H * 0.36); ctx.clip(); snow(ctx, W, H, t, 40, 0.8); ctx.restore();
    ctx.strokeStyle = g(0.85); ctx.lineWidth = 3; ctx.strokeRect(W * 0.06, H * 0.15, W * 0.22, H * 0.36);
    ctx.beginPath(); ctx.moveTo(W * 0.17, H * 0.15); ctx.lineTo(W * 0.17, H * 0.51); ctx.moveTo(W * 0.06, H * 0.33); ctx.lineTo(W * 0.28, H * 0.33); ctx.stroke();
    // The tree, with pale baubles and a star.
    const tx = W * 0.72, base = H * 0.8;
    ctx.fillStyle = g(0.18);
    for (let i = 0; i < 3; i++) {
      const w = W * (0.2 - i * 0.05), top = base - H * (0.22 + i * 0.16);
      ctx.beginPath(); ctx.moveTo(tx - w, base - H * i * 0.16); ctx.lineTo(tx, top); ctx.lineTo(tx + w, base - H * i * 0.16); ctx.fill();
    }
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = g(0.75 + 0.25 * Math.max(0, Math.sin(t * 3 + i)));
      ctx.beginPath(); ctx.arc(tx + (rnd(i, 1) - 0.5) * W * 0.26 * (1 - rnd(i, 2) * 0.6), base - H * rnd(i, 2) * 0.5, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = g(1);
    ctx.beginPath(); ctx.arc(tx, base - H * 0.56, 4, 0, Math.PI * 2); ctx.fill();
    // The little bell on a low branch, swinging.
    const swing = Math.sin(t * 8) * 0.5 * Math.max(0, 1 - Math.abs(t - 3.5) / 2.5);
    const bx = tx - W * 0.08, by = base - H * 0.28;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(swing);
    ctx.fillStyle = g(0.9);
    ctx.beginPath(); ctx.moveTo(-5, 10); ctx.quadraticCurveTo(-5, 0, 0, 0); ctx.quadraticCurveTo(5, 0, 5, 10); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 11, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // The family: the man and his wife, and three children in front, all looking at the tree.
    for (const [x, h, light] of [[0.38, 0.5, 0.12], [0.5, 0.46, 0.22], [0.36, 0.26, 0.3], [0.46, 0.22, 0.18], [0.55, 0.24, 0.26]] as const) {
      person(ctx, W * x, H * 0.88, H * h, g(light));
    }
    if (t > 2.2 && t < 5.5) subtitle(ctx, W, H, '"Listen! The bell on the tree."');
    else if (t >= 5.5) subtitle(ctx, W, H, '"No one is poor who has friends."');
  }

  private end(ctx: CanvasRenderingContext2D, W: number, H: number, t: number): void {
    ctx.fillStyle = g(0.06); ctx.fillRect(0, 0, W, H);
    snow(ctx, W, H, t, 50, 0.7);
    ctx.globalAlpha = Math.min(1, t / 0.6);
    ctx.fillStyle = g(0.95); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `italic bold ${Math.round(H * 0.16)}px Georgia, "Times New Roman", serif`;
    ctx.fillText('The End', W / 2, H * 0.45);
    ctx.font = `${Math.round(H * 0.05)}px Georgia, serif`;
    ctx.fillText('MERRY CHRISTMAS TO ALL', W / 2, H * 0.66);
    ctx.globalAlpha = 1;
  }
}

/** Snow: `n` flakes drifting down and a little sideways (`speed`: how fast). */
function snow(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, n: number, speed: number): void {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < n; i++) {
    const size = 0.8 + rnd(i, 3) * 1.8;
    const x = (rnd(i, 1) * W + Math.sin(t * 0.9 + i) * 8 + W) % W;
    const y = ((rnd(i, 2) * H + t * H * 0.18 * speed * (0.6 + size / 3)) % H);
    ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
  }
}

/** A subtitle along the bottom, white with a dark edge, as an old print would carry it. */
function subtitle(ctx: CanvasRenderingContext2D, W: number, H: number, text: string): void {
  ctx.font = `italic ${Math.round(H * 0.055)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.strokeText(text, W / 2, H * 0.92, W * 0.94);
  ctx.fillStyle = g(0.97);
  ctx.fillText(text, W / 2, H * 0.92, W * 0.94);
}

/** The man running: a long dark coat flapping, hat, arms out, legs going. */
function runner(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, t: number): void {
  const stride = Math.sin(t * 9);
  ctx.fillStyle = g(0.07);
  ctx.strokeStyle = g(0.07); ctx.lineCap = 'round';
  ctx.lineWidth = h * 0.06;
  ctx.beginPath(); ctx.moveTo(x, y - h * 0.38); ctx.lineTo(x - h * 0.08 * stride, y); ctx.moveTo(x, y - h * 0.38); ctx.lineTo(x + h * 0.08 * stride, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - h * 0.15, y - h * 0.3); ctx.lineTo(x - h * 0.11, y - h * 0.78); ctx.lineTo(x + h * 0.11, y - h * 0.78); ctx.lineTo(x + h * 0.15 + stride * h * 0.03, y - h * 0.3); ctx.fill();
  ctx.lineWidth = h * 0.05;
  ctx.beginPath(); ctx.moveTo(x - h * 0.1, y - h * 0.72); ctx.lineTo(x - h * 0.34, y - h * (0.9 + 0.05 * stride)); ctx.moveTo(x + h * 0.1, y - h * 0.72); ctx.lineTo(x + h * 0.34, y - h * (0.9 - 0.05 * stride)); ctx.stroke();
  ctx.fillStyle = g(0.75); ctx.beginPath(); ctx.arc(x, y - h * 0.86, h * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = g(0.07); ctx.fillRect(x - h * 0.13, y - h * 0.93, h * 0.26, h * 0.025); ctx.fillRect(x - h * 0.07, y - h * 1.01, h * 0.14, h * 0.09);
  // His open mouth, shouting for joy.
  ctx.fillStyle = g(0.1); ctx.beginPath(); ctx.arc(x, y - h * 0.83, h * 0.018, 0, Math.PI * 2); ctx.fill();
}

/** A figure from behind (or in silhouette), `h` tall, standing at `x`, feet at `y`. */
function person(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, shade: string): void {
  ctx.fillStyle = shade;
  ctx.beginPath(); ctx.moveTo(x - h * 0.17, y); ctx.lineTo(x - h * 0.13, y - h * 0.72); ctx.lineTo(x + h * 0.13, y - h * 0.72); ctx.lineTo(x + h * 0.17, y); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - h * 0.82, h * 0.11, 0, Math.PI * 2); ctx.fill();
}

/** The old print: grain, a flickering exposure, the odd scratch and a dark vignette. */
function film(ctx: CanvasRenderingContext2D, W: number, H: number, time: number): void {
  const frame = Math.floor(time * 12);
  ctx.fillStyle = `rgba(0,0,0,${0.06 + 0.08 * rnd(frame, 9)})`;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = rnd(i + frame * 90, 4) < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.25)';
    ctx.fillRect(rnd(i + frame * 90, 5) * W, rnd(i + frame * 90, 6) * H, 1, 1);
  }
  if (rnd(frame, 11) < 0.3) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
    const sx = rnd(frame, 12) * W;
    ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + 3, H); ctx.stroke();
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
