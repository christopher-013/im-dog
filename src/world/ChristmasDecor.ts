import {
  BoxGeometry,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  QuadraticBezierCurve3,
  Shape,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
} from 'three';
import { CHRISTMAS_DECOR } from '../config/christmas';
import { mulberry32 } from '../utils/random';

/** The light bulbs' colours, cycled along each string. */
const BULBS = ['#ff3b3b', '#ffd23f', '#3bd16f', '#4aa8ff', '#ff8a2a'] as const;

/**
 * Christmas's decorations (D38): a decorated tree with twinkling lights, a star and presents in the living room,
 * coloured string lights across its window, a wreath by the front door, and a garland and three stockings on the
 * family-room mantel. Presentation only, like Halloween's: no colliders (corners, walls, the mantel), no lights (the
 * bulbs glow on their own), hidden outside Christmas. Built in code.
 */
export class ChristmasDecor {
  readonly object = new Group();
  /** One material per bulb colour, so twinkling is a handful of colour changes, not per bulb. */
  private readonly bulbs: MeshBasicMaterial[] = [];
  private readonly star: MeshBasicMaterial;
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private time = 0;
  private readonly snow: Points<BufferGeometry, ShaderMaterial>;

  constructor() {
    this.object.name = 'Christmas decorations';
    this.object.visible = false;
    for (const color of BULBS) this.bulbs.push(this.material(new MeshBasicMaterial({ color, toneMapped: false })));
    this.star = this.material(new MeshBasicMaterial({ color: '#ffe27a', toneMapped: false }));
    this.buildTree();
    this.buildWindowLights();
    this.buildWreath();
    this.buildMantel();
    this.snow = this.buildSnow();
  }

  set visible(on: boolean) {
    this.object.visible = on;
  }

  get visible(): boolean {
    return this.object.visible;
  }

  /** The bulbs twinkle, each colour in its own time, and the star glimmers. */
  update(dt: number): void {
    if (!this.object.visible) return;
    this.time += dt;
    const c = new Color();
    this.bulbs.forEach((m, i) => {
      const on = 0.55 + 0.45 * Math.max(0, Math.sin(this.time * CHRISTMAS_DECOR.twinkle * Math.PI * 2 + i * 1.7));
      m.color.copy(c.set(BULBS[i]!)).multiplyScalar(on);
    });
    this.snow.material.uniforms.time!.value = this.time;
    const glimmer = 0.85 + 0.15 * Math.sin(this.time * 2.3);
    this.star.color.setRGB(1 * glimmer, 0.89 * glimmer, 0.48 * glimmer);
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }

  /** The tree: a trunk in a red pot on a skirt, four tiers of branches, ornaments, a spiral of lights, a star. */
  private buildTree(): void {
    const t = CHRISTMAS_DECOR.tree;
    const tree = new Group();
    tree.name = 'Christmas tree';
    tree.position.set(t.x, 0, t.z);
    this.object.add(tree);
    const green = this.material(new MeshStandardMaterial({ color: '#1f6b3a', roughness: 0.9 }));
    const darkGreen = this.material(new MeshStandardMaterial({ color: '#17532c', roughness: 0.9 }));
    const bark = this.material(new MeshStandardMaterial({ color: '#5a3a24', roughness: 0.9 }));
    const pot = this.material(new MeshStandardMaterial({ color: '#b3121f', roughness: 0.55 }));
    const skirt = this.material(new MeshStandardMaterial({ color: '#f1ece2', roughness: 0.95, side: DoubleSide }));
    this.mesh(new CylinderGeometry(t.radius * 1.08, t.radius * 1.08, 0.01, 28), skirt, tree, [0, 0.005, 0]);
    this.mesh(new CylinderGeometry(0.13, 0.11, 0.2, 18), pot, tree, [0, 0.1, 0]);
    this.mesh(new CylinderGeometry(0.035, 0.045, 0.3, 10), bark, tree, [0, 0.3, 0]);
    // Tiers, each a cone a little narrower and higher than the last, alternating greens.
    const tiers = 4, base = 0.32, top = t.height;
    for (let i = 0; i < tiers; i++) {
      const k = i / tiers;
      const radius = t.radius * (1 - k * 0.72);
      const height = (top - base) * 0.42;
      const y = base + (top - base) * k * 0.82 + height / 2;
      this.mesh(new ConeGeometry(radius, height, 14, 1), i % 2 ? darkGreen : green, tree, [0, y, 0]);
    }
    // Ornaments: shiny balls scattered over the branches' surface (deterministic, so it's the same tree each visit).
    const rand = mulberry32(25);
    const ornament = this.geometry(new SphereGeometry(0.028, 12, 10));
    const shinies = ['#c8102e', '#e3b23c', '#2f6fd6', '#f4f1ea', '#8e2bb3'].map((c) => this.material(new MeshStandardMaterial({ color: c, metalness: 0.6, roughness: 0.25 })));
    const surface = (h: number) => t.radius * (1 - Math.min(1, (h - base) / (top - base)) * 0.92);
    for (let i = 0; i < 26; i++) {
      const h = base + 0.08 + rand() * (top - base - 0.25);
      const a = rand() * Math.PI * 2;
      const r = surface(h) * 0.92;
      this.mesh(ornament, shinies[i % shinies.length]!, tree, [Math.cos(a) * r, h, Math.sin(a) * r]);
    }
    // The lights: a spiral of bulbs round the tree, bottom to top.
    const bulb = this.geometry(new SphereGeometry(0.014, 8, 6));
    const turns = 4.5, count = 40;
    for (let i = 0; i < count; i++) {
      const k = i / count;
      const h = base + 0.06 + k * (top - base - 0.15);
      const a = k * turns * Math.PI * 2;
      const r = surface(h) * 0.97;
      this.mesh(bulb, this.bulbs[i % this.bulbs.length]!, tree, [Math.cos(a) * r, h, Math.sin(a) * r]);
    }
    // The star on top: a five-pointed star, glowing, facing the room (+x, toward the couch).
    const star = this.mesh(new ExtrudeGeometry(starShape(0.085, 0.036), { depth: 0.02, bevelEnabled: false }), this.star, tree, [0, top + 0.08, 0]);
    star.rotation.y = Math.PI / 2;
    star.geometry.center();
    // Presents under it: wrapped boxes with ribbons.
    const wraps = ['#c8102e', '#2f6fd6', '#e3b23c', '#2f9e5b'].map((c) => this.material(new MeshStandardMaterial({ color: c, roughness: 0.6 })));
    const ribbon = this.material(new MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.5 }));
    const gold = this.material(new MeshStandardMaterial({ color: '#e3b23c', metalness: 0.5, roughness: 0.35 }));
    const presents: [number, number, number, number, number][] = [[0.34, -0.12, 0.2, 0, 0.3], [0.26, 0.24, 0.16, 1, -0.4], [-0.08, 0.38, 0.14, 2, 0.2], [0.42, 0.2, 0.12, 3, 0.9]];
    for (const [x, z, s, i, yaw] of presents) {
      const box = new Group(); box.position.set(x, s / 2, z); box.rotation.y = yaw; tree.add(box);
      this.mesh(new BoxGeometry(s, s, s), wraps[i]!, box, [0, 0, 0]);
      this.mesh(new BoxGeometry(s + 0.004, s + 0.004, 0.022), i === 2 ? ribbon : gold, box, [0, 0, 0]);
      this.mesh(new BoxGeometry(0.022, s + 0.004, s + 0.004), i === 2 ? ribbon : gold, box, [0, 0, 0]);
      this.mesh(new TorusGeometry(0.022, 0.007, 6, 12), i === 2 ? ribbon : gold, box, [0, s / 2 + 0.01, 0]).rotation.y = Math.PI / 4;
    }
  }

  /** A string of coloured bulbs sagging across the living room's window, between two hooks. */
  private buildWindowLights(): void {
    const l = CHRISTMAS_DECOR.lights;
    const from = new Vector3(l.from.x + 0.06, l.y, l.from.z);
    const to = new Vector3(l.to.x + 0.06, l.y, l.to.z);
    const middle = from.clone().lerp(to, 0.5);
    middle.y -= l.sag; middle.x += 0.04;
    const curve = new QuadraticBezierCurve3(from, middle, to);
    const wire = this.material(new MeshStandardMaterial({ color: '#1d3a24', roughness: 0.8 }));
    this.mesh(new TubeGeometry(curve, 24, 0.003, 4), wire, this.object, [0, 0, 0]);
    const bulb = this.geometry(new SphereGeometry(1, 8, 6));
    for (let i = 0; i < l.bulbs; i++) {
      const at = curve.getPoint((i + 0.5) / l.bulbs);
      const mesh = this.mesh(bulb, this.bulbs[i % this.bulbs.length]!, this.object, [at.x + 0.01, at.y - 0.03, at.z]);
      mesh.scale.set(0.014, 0.022, 0.014);
    }
  }

  /** A wreath on the wall by the front door: a ring of greenery with berries and a red bow. */
  private buildWreath(): void {
    const w = CHRISTMAS_DECOR.wreath;
    const wreath = new Group();
    wreath.name = 'Wreath';
    wreath.position.set(w.x + 0.035, w.y, w.z);
    wreath.rotation.y = Math.PI / 2;
    this.object.add(wreath);
    const green = this.material(new MeshStandardMaterial({ color: '#1f6b3a', roughness: 0.9 }));
    const red = this.material(new MeshStandardMaterial({ color: '#c8102e', roughness: 0.5 }));
    this.mesh(new TorusGeometry(w.radius, w.radius * 0.32, 10, 28), green, wreath, [0, 0, 0]);
    const berry = this.geometry(new SphereGeometry(0.014, 8, 6));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      this.mesh(berry, red, wreath, [Math.cos(a) * w.radius, Math.sin(a) * w.radius, w.radius * 0.3]);
    }
    // The bow at the bottom: two loops and two tails.
    for (const side of [-1, 1]) {
      this.mesh(new TorusGeometry(0.035, 0.012, 6, 14), red, wreath, [side * 0.035, -w.radius, 0.06]).scale.set(1, 0.7, 1);
      this.mesh(new BoxGeometry(0.022, 0.09, 0.008), red, wreath, [side * 0.022, -w.radius - 0.06, 0.06]).rotation.z = side * 0.3;
    }
  }

  /** A garland of greenery and red berries along the mantel's front, and three stockings hanging from it. */
  private buildMantel(): void {
    const m = CHRISTMAS_DECOR.mantel;
    const green = this.material(new MeshStandardMaterial({ color: '#1f6b3a', roughness: 0.9 }));
    const red = this.material(new MeshStandardMaterial({ color: '#c8102e', roughness: 0.6 }));
    const white = this.material(new MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.95 }));
    const gold = this.material(new MeshStandardMaterial({ color: '#e3b23c', metalness: 0.5, roughness: 0.35 }));
    const half = m.length / 2;
    // The garland swags down a little between three points along the front edge.
    // Draped along the shelf's front edge (`front` toward the room from `z`), swagging below it.
    const edge = m.z - m.front;
    const points = [-half, -half / 2, 0, half / 2, half].map((dx, i) => new Vector3(m.x + dx, m.y - (i % 2 ? 0.06 : 0) + 0.02, edge));
    for (let i = 0; i < points.length - 1; i++) {
      const curve = new QuadraticBezierCurve3(points[i]!, points[i]!.clone().lerp(points[i + 1]!, 0.5).setY(m.y - 0.08), points[i + 1]!);
      this.mesh(new TubeGeometry(curve, 12, 0.035, 8), green, this.object, [0, 0, 0]);
    }
    const berry = this.geometry(new SphereGeometry(0.018, 8, 6));
    for (let i = 0; i <= 12; i++) {
      const x = m.x - half + (m.length * i) / 12;
      this.mesh(berry, i % 3 === 0 ? gold : red, this.object, [x, m.y - 0.02 - 0.03 * Math.abs(Math.sin((i / 12) * Math.PI * 4)), edge - 0.035]);
    }
    // Stockings: a red sock with a white cuff, hanging from the edge, toes pointing the same way.
    for (const dx of m.stockings) {
      const stocking = new Group();
      stocking.name = 'Stocking';
      stocking.position.set(m.x + dx, m.y - 0.04, edge + 0.02);
      this.object.add(stocking);
      this.mesh(new BoxGeometry(0.11, 0.06, 0.06), white, stocking, [0, -0.03, 0]);
      this.mesh(new BoxGeometry(0.095, 0.2, 0.05), red, stocking, [0, -0.16, 0]);
      this.mesh(new BoxGeometry(0.14, 0.07, 0.05), red, stocking, [0.025, -0.27, 0]);
      this.mesh(new SphereGeometry(0.035, 10, 8), red, stocking, [0.09, -0.27, 0]);
    }
  }

  /**
   * Snow outside the windows: one cloud of points over every box in `CHRISTMAS_DECOR.snow`, each flake falling in a
   * loop from the top of its box to the ground and drifting a little, all moved by the GPU (a time uniform): no
   * per-frame work but that one number.
   */
  private buildSnow(): Points<BufferGeometry, ShaderMaterial> {
    const s = CHRISTMAS_DECOR.snow;
    const rand = mulberry32(31);
    const positions: number[] = [], spans: number[] = [], seeds: number[] = [];
    for (const box of s.boxes) {
      const n = Math.round((box.maxX - box.minX) * (box.maxZ - box.minZ) * box.density);
      for (let i = 0; i < n; i++) {
        positions.push(box.minX + rand() * (box.maxX - box.minX), rand() * box.height, box.minZ + rand() * (box.maxZ - box.minZ));
        spans.push(box.height);
        seeds.push(rand());
      }
    }
    const geometry = this.geometry(new BufferGeometry());
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('span', new Float32BufferAttribute(spans, 1));
    geometry.setAttribute('seed', new Float32BufferAttribute(seeds, 1));
    const material = this.material(new ShaderMaterial({
      uniforms: { time: { value: 0 }, speed: { value: s.speed }, size: { value: s.size } },
      transparent: true, depthWrite: false,
      vertexShader: `
        uniform float time, speed, size;
        attribute float span, seed;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          // Fall in a loop down the box's height, each flake at its own pace, drifting as it goes.
          p.y = mod(p.y - time * speed * (0.7 + 0.6 * seed), span);
          p.x += sin(time * 0.9 + seed * 6.283) * 0.18;
          p.z += cos(time * 0.7 + seed * 9.1) * 0.18;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = size * (0.7 + 0.6 * seed) * 900.0 / max(0.5, -mv.z);
          // Fading in at the top and out at the ground.
          vAlpha = smoothstep(0.0, 0.3, p.y) * smoothstep(span, span - 0.4, p.y);
        }`,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(1.0, 1.0, 1.0, vAlpha * (1.0 - smoothstep(0.25, 0.5, d)) * 0.9);
        }`,
    }));
    const points = new Points(geometry, material);
    points.name = 'Snow';
    this.object.add(points);
    return points;
  }

  private mesh(geometry: BufferGeometry, material: Material, parent: Group, at: [number, number, number]): Mesh {
    if (!this.geometries.includes(geometry)) this.geometries.push(geometry);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...at);
    mesh.castShadow = !(material instanceof MeshBasicMaterial);
    parent.add(mesh);
    return mesh;
  }

  private geometry<T extends BufferGeometry>(geometry: T): T {
    this.geometries.push(geometry);
    return geometry;
  }

  private material<T extends Material>(material: T): T {
    this.materials.push(material);
    return material;
  }
}

/** A five-pointed star (`outer` and `inner` radii), point up. */
function starShape(outer: number, inner: number): Shape {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}
