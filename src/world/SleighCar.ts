import {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry,
  DataTexture, DoubleSide, EquirectangularReflectionMapping, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Points, PointsMaterial, RGBAFormat, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace,
  TorusGeometry, TubeGeometry, Vector3, type Material, type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CARS } from '../config/cars';
import type { RideCar } from './RideCar';

type Point = readonly [number, number, number];
const S = CARS.sleigh;
/** Half the sleigh's width (its side panels). */
const SIDE = 0.72;
/** Its runners, either side under it. */
const RUNNER = 0.62;
/** How far a reindeer's body sits below where it's modelled (so its legs reach the ground at their length). */
const DEER_DROP = -0.12;

/** One reindeer's legs (each turns at the hip or shoulder) and its whole body (it bobs as it gallops). */
interface Deer { body: Group; legs: { pivot: Group; phase: number }[]; base: number }

/**
 * Santa's sleigh (owner, 2026-12-13, D38; at Christmas only): a red sleigh with gold trim, a swan-curl front and
 * curling gold runners, green velvet seats, Santa's sack and presents in the back, pulled by four reindeer in two
 * pairs on red-and-gold harness with jingle bells. The leader on the left has a glowing red nose. It flies: the team
 * gallops and the sleigh lifts off the road (`hover`), trailing gold sparkles. Original, built in code; no assets.
 * +z forward, passenger −x. No doors or windows (an open sleigh): those commands are kept only as numbers.
 * Static parts are batched by material within each moving assembly (the sleigh, each reindeer, each leg).
 */
export class SleighCar implements RideCar {
  readonly id = 'sleigh' as const;
  readonly object = new Group();
  readonly seats = { passenger: new Vector3(...S.passenger), driver: new Vector3(...S.driver) };
  readonly window = new Vector3(...S.window);
  readonly headOut = S.headOut;
  readonly hover = S.hover;
  readonly cabinView = S.cabinView;
  readonly roofless = true;
  readonly departLine = S.departLine;
  private readonly deer: Deer[] = [];
  private readonly geometries = new Set<BufferGeometry>();
  private readonly materials = new Set<Material>();
  private readonly reflection: DataTexture;
  private readonly sparkles: Points;
  private readonly sparkleColors: BufferAttribute;
  private noseGlow!: Mesh;
  private lastTime: number | null = null;
  private gallop = 0;
  /** Prancing out of (or back into) the Garage, 0..1, easing in and out with the sleigh's speed. */
  private prance = 0;
  private pranceAim = 0;
  private passengerOpen = 0;
  private driverOpen = 0;
  private greetOpen = 0;
  private windowDown = 0;

  constructor() {
    this.object.name = "Santa's sleigh";
    this.reflection = this.sky();
    const red = this.material('#b3121f', 0.15, 0.35);
    const gold = this.material('#d9a93a', 0.85, 0.3);
    const velvet = this.material('#1d5a34', 0, 0.85);
    const sack = this.material('#7a4a2a', 0, 0.95);
    const white = this.material('#f4f1ea', 0, 0.8);
    const giftColors = ['#2f7bd6', '#e8c13a', '#2f9e5b', '#c9283a'].map((c) => this.material(c, 0.05, 0.6));
    const fur = this.material('#8a5a36', 0, 0.9);
    const pale = this.material('#e9dcc6', 0, 0.9);
    const antler = this.material('#c9ab7c', 0, 0.75);
    const black = this.material('#141012', 0.1, 0.5);
    const strap = this.material('#a3141f', 0.1, 0.55);

    // ---- the sleigh
    const { front, back, floor } = S.body;
    for (const side of [-1, 1]) {
      this.sideShape(side, this.profile(), red);
      // Gold along the top of each side, round the swan curl, and a scroll on its face.
      this.pipe(this.rim().map(([z, y]) => [side * (SIDE + 0.01), y, z]), 0.022, gold);
      const scroll = this.add(new TorusGeometry(0.11, 0.018, 8, 22, Math.PI * 1.6), gold, [side * (SIDE + 0.02), 0.78, -0.6]);
      scroll.rotation.y = Math.PI / 2;
      const scroll2 = this.add(new TorusGeometry(0.07, 0.014, 8, 18, Math.PI * 1.5), gold, [side * (SIDE + 0.02), 0.86, -1.95]);
      scroll2.rotation.y = Math.PI / 2;
      // Runners: gold, along the ground and curling up and round at the front; three struts up to the body.
      const runner: Point[] = [[side * RUNNER, 0.1, back - 0.1], [side * RUNNER, 0.04, back + 0.3], [side * RUNNER, 0.04, -0.4],
        [side * RUNNER, 0.12, -0.05], [side * RUNNER, 0.34, 0.08], [side * RUNNER, 0.5, -0.04], [side * RUNNER, 0.42, -0.16]];
      this.pipe(runner, 0.025, gold);
      for (const z of [-2.1, -1.3, -0.5]) this.pipe([[side * RUNNER, 0.05, z], [side * (SIDE - 0.05), floor - 0.04, z + 0.06]], 0.016, gold);
    }
    // Floor, the front board (a curved dash) and the high back.
    this.box([SIDE * 2, 0.05, back - front - 0.3], [0, floor - 0.02, (front + back) / 2 - 0.15], red);
    this.surface((u, v) => [v * SIDE, floor + (1.0 - floor) * u, -0.42 + 0.22 * u * u], 3, 8, red);
    this.box([SIDE * 2, 0.86, 0.05], [0, floor + 0.43, back + 0.03], red);
    this.pipe([[-SIDE, 1.0, -0.2], [0, 1.03, -0.2], [SIDE, 1.0, -0.2]], 0.02, gold);
    // The bench: two green velvet seats with a tall back, gold piping along its top.
    for (const s of Object.values(this.seats)) {
      this.add(new RoundedBoxGeometry(0.62, 0.1, 0.5, 2, 0.035), velvet, [s.x, s.y - 0.05, s.z]);
      this.box([0.62, s.y - 0.1 - floor, 0.46], [s.x, (s.y - 0.1 + floor) / 2, s.z], red);
    }
    const bench = this.add(new RoundedBoxGeometry(1.36, 0.6, 0.12, 2, 0.04), velvet, [0, 1.02, -1.62]);
    bench.rotation.x = 0.15;
    this.pipe([[-0.68, 1.33, -1.67], [0, 1.36, -1.67], [0.68, 1.33, -1.67]], 0.02, gold);
    // Behind them: Santa's sack, tied at the top, and a little pile of presents with ribbons.
    const bag = this.add(new SphereGeometry(0.32, 16, 12), sack, [0.18, floor + 0.38, -2.08]);
    bag.scale.set(1, 1.25, 0.85);
    this.add(new CylinderGeometry(0.06, 0.1, 0.12, 10), sack, [0.18, floor + 0.83, -2.08]);
    this.add(new TorusGeometry(0.07, 0.015, 6, 14), strap, [0.18, floor + 0.78, -2.08]).rotation.x = Math.PI / 2;
    const gifts: [number, number, number, number][] = [[-0.36, 0.26, -2.15, 0], [-0.42, 0.2, -1.88, 1], [-0.3, 0.16, -2.15, 2], [0.5, 0.22, -2.18, 3]];
    for (const [x, size, z, i] of gifts) {
      const y = floor + (i === 2 ? 0.26 + size / 2 : size / 2);
      this.box([size, size, size], [x, y, z], giftColors[i]!);
      this.box([size + 0.006, size + 0.006, 0.03], [x, y, z], i === 1 ? strap : gold);
      this.box([0.03, size + 0.006, size + 0.006], [x, y, z], i === 1 ? strap : gold);
    }
    // The shaft from the front of the sleigh between the reindeer, and the reins back to the driver.
    this.pipe([[0, floor, front - 0.05], [0, 0.62, S.pairs[1].z], [0, 0.7, S.pairs[0].z + 0.2]], 0.022, gold);
    for (const pair of S.pairs) for (const side of [-1, 1]) {
      this.pipe([[side * pair.x, 1.05, pair.z + 0.32], [side * 0.3, 1.0, pair.z - 0.6], [0.3 + side * 0.05, 1.0, -0.8]], 0.006, strap);
      // Traces along each reindeer's side to the shaft.
      this.pipe([[side * (pair.x - 0.17), 0.82, pair.z + 0.25], [side * 0.12, 0.7, pair.z - 0.6]], 0.008, black);
    }

    // ---- the reindeer
    S.pairs.forEach((pair, p) => {
      for (const side of [-1, 1]) {
        const lead = p === 0 && side === -1;
        this.reindeer([side * pair.x, 0, pair.z], { fur, pale, antler, black, strap, gold, white }, lead, (p * 2 + (side > 0 ? 1 : 0)) * 0.7);
      }
    });

    this.batch(this.object);

    // The sparkle trail (kept out of batching: it changes every frame).
    const n = S.sparkles.count;
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(n * 3), 3));
    this.sparkleColors = new Float32BufferAttribute(new Float32Array(n * 3), 3);
    geometry.setAttribute('color', this.sparkleColors);
    const material = new PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
    this.sparkles = new Points(geometry, material);
    this.sparkles.name = 'Sparkle trail';
    this.sparkles.frustumCulled = false;
    this.sparkles.visible = false;
    this.geometries.add(geometry); this.materials.add(material);
    this.object.add(this.sparkles);
    this.updatePresentation(0);
  }

  setPassengerDoor(open: number): void { this.passengerOpen = clamp(open); }
  setDriverDoor(open: number): void { this.driverOpen = clamp(open); }
  /** No doors to greet with: the reindeer do that, shaking their bells. */
  setFalconDoors(open: number): void { this.greetOpen = clamp(open); }
  setPassengerWindow(down: number): void { this.windowDown = clamp(down); }
  get passengerDoorOpen(): number { return this.passengerOpen; }
  get driverDoorOpen(): number { return this.driverOpen; }
  get falconDoorsOpen(): number { return this.greetOpen; }
  get passengerWindowDown(): number { return this.windowDown; }
  /** Runners slide; nothing turns. */
  roll(): void {}

  /** How hard the team's galloping (0..1, from the takeoff's `wheel` curve), and whether it's flying (sparkles). */
  setHover(amount: number): void {
    this.gallop = clamp(amount);
    this.sparkles.visible = this.gallop > 0.5;
  }

  /** Moving in or out of the Garage at `speed` m/s: the reindeer prance (owner, 2026-12-14). */
  setMotion(speed: number): void {
    this.pranceAim = Math.min(1, speed / 0.6);
  }

  /** The team's legs and bobbing, the red nose's glow and the sparkles, on game time (frozen by pause). */
  updatePresentation(time: number): void {
    const dt = this.lastTime === null ? 0 : Math.max(0, time - this.lastTime);
    this.lastTime = time;
    this.prance += (this.pranceAim - this.prance) * Math.min(1, dt * 5);
    const g = this.gallop, p = this.prance;
    for (const deer of this.deer) {
      deer.legs.forEach(({ pivot, phase }, i) => {
        // Galloping (flying): long sweeps. Prancing: a high-stepping trot, diagonal pairs together, each hoof
        // lifting forward sharply and setting down (only forward of straight, like a pony's high step).
        const gallop = 0.55 * g * Math.sin(time * 9 + phase);
        const trot = Math.max(0, Math.sin(time * 7 + deer.legs[0]!.phase + (i === 0 || i === 3 ? 0 : Math.PI)));
        pivot.rotation.x = gallop - 0.75 * p * trot * trot + 0.05 * Math.sin(time * 1.3 + phase);
      });
      const bounce = 0.035 * g * Math.abs(Math.sin(time * 9 + deer.legs[0]!.phase)) + 0.025 * p * Math.abs(Math.sin(time * 7 + deer.legs[0]!.phase));
      deer.body.position.y = deer.base + bounce;
      // A proud nod of the head as they prance (the whole body pitches a touch).
      deer.body.rotation.x = -0.04 * p * Math.sin(time * 14 + deer.legs[0]!.phase);
    }
    const glow = this.noseGlow.material as MeshBasicMaterial;
    glow.opacity = 0.45 + 0.2 * Math.sin(time * 3.1);
    if (!this.sparkles.visible) return;
    const { count, length, speed } = S.sparkles;
    const position = this.sparkles.geometry.attributes.position as BufferAttribute;
    for (let i = 0; i < count; i++) {
      // Each streams back from the runners, drifting down and out, fading as it goes.
      const f = (time * speed / length + i / count) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const wobble = Math.sin(i * 12.9898) * 0.5;
      position.setXYZ(i, side * (RUNNER + f * 0.5 * Math.abs(wobble)) + wobble * 0.15 * f, 0.05 - f * 0.7 + 0.1 * Math.sin(time * 4 + i), S.body.back - f * length);
      const bright = (1 - f) * (0.6 + 0.4 * Math.sin(time * 11 + i * 3.7));
      this.sparkleColors.setXYZ(i, bright, bright * 0.82, bright * 0.45);
    }
    position.needsUpdate = true;
    this.sparkleColors.needsUpdate = true;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.reflection.dispose();
    this.object.removeFromParent();
  }

  /** The sleigh's side, back to front (shape x = car z, y up): the high back, a dip for the seats, the swan curl. */
  private profile(): Shape {
    const { front, back, floor } = S.body;
    const s = new Shape();
    s.moveTo(back, floor - 0.05);
    s.lineTo(back, 1.28);
    s.quadraticCurveTo(back + 0.25, 1.36, back + 0.45, 1.05);
    s.quadraticCurveTo(-1.3, 0.9, -0.75, 0.95);
    s.quadraticCurveTo(-0.35, 1.0, -0.22, 1.32);
    s.quadraticCurveTo(-0.12, 1.5, front + 0.05, 1.36);
    s.quadraticCurveTo(front + 0.12, 1.2, -0.25, 1.12);
    s.quadraticCurveTo(-0.2, 0.7, -0.5, floor - 0.05);
    s.lineTo(back, floor - 0.05);
    return s;
  }

  /** Points along the top of the side (z, y), for the gold rim. */
  private rim(): [number, number][] {
    const { back, front } = S.body;
    return [[back, 1.28], [back + 0.25, 1.3], [back + 0.45, 1.05], [-1.3, 0.93], [-0.75, 0.96], [-0.35, 1.04], [-0.22, 1.32], [-0.13, 1.45], [front + 0.05, 1.36], [front + 0.05, 1.24], [-0.25, 1.14]];
  }

  /** One reindeer standing at `at`, facing forward: body, neck and head, antlers, legs (animated), tail, harness. */
  private reindeer(at: Point, m: Record<'fur' | 'pale' | 'antler' | 'black' | 'strap' | 'gold' | 'white', Material>, lead: boolean, phase: number): void {
    const root = new Group(); root.name = lead ? 'Lead reindeer (red nose)' : 'Reindeer';
    root.position.set(...at);
    this.object.add(root);
    // Standing a little lower than the legs' full length (sturdier legs, a deeper body).
    const body = new Group(); body.position.y = DEER_DROP;
    root.add(body);
    // The barrel, a pale belly and rump, the neck rising forward to the head.
    const barrel = this.add(new SphereGeometry(1, 16, 12), m.fur, [0, 0.86, 0], body); barrel.scale.set(0.17, 0.2, 0.44);
    const belly = this.add(new SphereGeometry(1, 14, 10), m.pale, [0, 0.8, -0.02], body); belly.scale.set(0.14, 0.15, 0.36);
    const rump = this.add(new SphereGeometry(1, 12, 10), m.pale, [0, 0.9, -0.42], body); rump.scale.set(0.12, 0.12, 0.06);
    this.pipe([[0, 0.95, 0.32], [0, 1.12, 0.44], [0, 1.27, 0.5]], 0.085, m.fur, body);
    const head = this.add(new SphereGeometry(1, 14, 10), m.fur, [0, 1.33, 0.58], body); head.scale.set(0.085, 0.09, 0.13);
    const muzzle = this.add(new SphereGeometry(1, 12, 8), m.pale, [0, 1.29, 0.69], body); muzzle.scale.set(0.06, 0.055, 0.07);
    for (const side of [-1, 1]) {
      const ear = this.add(new ConeGeometry(0.03, 0.09, 8), m.fur, [side * 0.07, 1.42, 0.55], body);
      ear.rotation.set(0, 0, side * -1.1);
      this.add(new SphereGeometry(0.014, 8, 6), m.black, [side * 0.055, 1.36, 0.66], body);
      // Antlers: a main beam curving up and back, three tines off it.
      const beam: Point[] = [[side * 0.04, 1.42, 0.54], [side * 0.12, 1.56, 0.5], [side * 0.18, 1.68, 0.42], [side * 0.2, 1.76, 0.32]];
      this.pipe(beam, 0.013, m.antler, body);
      for (const [from, to] of [[1, [side * 0.17, 1.66, 0.6]], [2, [side * 0.26, 1.76, 0.5]], [3, [side * 0.28, 1.84, 0.36]]] as const) {
        this.pipe([beam[from]!, to], 0.009, m.antler, body);
      }
    }
    if (lead) {
      const nose = this.add(new SphereGeometry(0.03, 12, 10), this.material('#ff1d14', 0, 0.3, '#ff2a1a', 1.6), [0, 1.3, 0.765], body);
      nose.name = 'Red nose';
      const glowMaterial = new MeshBasicMaterial({ color: '#ff3020', transparent: true, opacity: 0.5, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
      this.materials.add(glowMaterial);
      this.noseGlow = this.add(new SphereGeometry(0.075, 14, 10), glowMaterial, [0, 1.3, 0.765], body);
      this.noseGlow.name = 'Red nose glow'; this.noseGlow.castShadow = false;
    } else this.add(new SphereGeometry(0.022, 10, 8), m.black, [0, 1.3, 0.76], body);
    // A little white tail.
    this.add(new SphereGeometry(0.045, 10, 8), m.white, [0, 0.98, -0.46], body);
    // Harness: a red collar with gold bells, and a red band round the middle.
    const collar = this.add(new TorusGeometry(0.1, 0.022, 8, 20), m.strap, [0, 1.1, 0.4], body); collar.rotation.x = Math.PI / 2 - 0.9;
    for (const a of [-0.9, -0.3, 0.3, 0.9]) this.add(new SphereGeometry(0.022, 10, 8), m.gold, [Math.sin(a) * 0.11, 1.05 - 0.04 * Math.cos(a), 0.45 + 0.05 * Math.cos(a)], body);
    const band = this.add(new TorusGeometry(0.19, 0.022, 8, 22), m.strap, [0, 0.86, 0.12], body); band.scale.set(0.92, 1.05, 1);
    // Legs, turning at the hip and shoulder: a fore pair and a hind pair, in a gallop's order.
    const legs: Deer['legs'] = [];
    for (const [x, z, offset] of [[-0.09, 0.28, 0], [0.09, 0.28, 0.6], [-0.09, -0.3, Math.PI], [0.09, -0.3, Math.PI + 0.6]] as const) {
      const pivot = new Group(); pivot.position.set(x, 0.78, z);
      body.add(pivot);
      this.add(new CylinderGeometry(0.048, 0.034, 0.34, 8), m.fur, [0, -0.15, 0], pivot);
      this.add(new CylinderGeometry(0.031, 0.026, 0.3, 8), m.fur, [0, -0.46, 0.02], pivot);
      this.add(new CylinderGeometry(0.034, 0.036, 0.05, 8), m.black, [0, -0.635, 0.02], pivot);
      legs.push({ pivot, phase: phase + offset });
    }
    this.deer.push({ body, legs, base: DEER_DROP });
  }

  /** A side profile (shape x = car z) stood up on side `side` (−1 passenger, 1 driver). */
  private sideShape(side: number, shape: Shape, material: Material): void {
    const g = new ShapeGeometry(shape, 12); g.rotateY(-Math.PI / 2);
    this.add(g, material, [side * SIDE, 0, 0]);
  }

  /** A smooth surface over `u` 0..1 and `v` −1..1 (`nu` × `nv` cells), from `point(u, v)` in car space. */
  private surface(point: (u: number, v: number) => Point, nu: number, nv: number, material: Material): Mesh {
    const positions: number[] = [], uvs: number[] = [], index: number[] = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const p = point(i / nu, (j / nv) * 2 - 1);
      positions.push(...p); uvs.push(p[2], p[0]);
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
    g.setIndex(index); g.computeVertexNormals();
    return this.add(g, material, [0, 0, 0]);
  }

  private material(color: string, metalness: number, roughness: number, emissive = '#000000', emissiveIntensity = 0): MeshStandardMaterial {
    const m = new MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity, side: DoubleSide, envMap: this.reflection, envMapIntensity: 0.8 });
    m.shadowSide = BackSide;
    this.materials.add(m); return m;
  }
  private add(g: BufferGeometry, material: Material, at: Point, parent: Object3D = this.object): Mesh {
    this.geometries.add(g);
    const mesh = new Mesh(g, material); mesh.position.set(...at); mesh.castShadow = !material.transparent; mesh.receiveShadow = true;
    parent.add(mesh); return mesh;
  }
  private box(size: Point, at: Point, material: Material, parent: Object3D = this.object): Mesh {
    return this.add(new BoxGeometry(...size), material, at, parent);
  }
  private pipe(points: Point[], radius: number, material: Material, parent: Object3D = this.object): void {
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal');
    this.add(new TubeGeometry(curve, Math.max(2, (points.length - 1) * 6), radius, 6, false), material, [0, 0, 0], parent);
  }
  /** One draw per material within each assembly (the sleigh, each reindeer, each leg). Named meshes stay apart. */
  private batch(parent: Object3D): void {
    const byMaterial = new Map<Material, Mesh[]>();
    for (const child of [...parent.children]) {
      if (child instanceof Group) this.batch(child);
      if (!(child instanceof Mesh) || child.name) continue;
      const mat = child.material as Material;
      const group = byMaterial.get(mat) ?? []; group.push(child); byMaterial.set(mat, group);
    }
    for (const [mat, meshes] of byMaterial) {
      if (meshes.length < 2) continue;
      const parts = meshes.map((mesh) => {
        mesh.updateMatrix();
        const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        return g.applyMatrix4(mesh.matrix);
      });
      for (const p of parts) { if (!p.attributes.normal) p.computeVertexNormals(); if (!p.attributes.uv) p.setAttribute('uv', new Float32BufferAttribute(new Float32Array(p.attributes.position!.count * 2), 2)); }
      const merged = mergeGeometries(parts);
      for (const p of parts) p.dispose();
      if (!merged) throw new Error('Could not batch sleigh geometry');
      for (const mesh of meshes) { mesh.removeFromParent(); mesh.geometry.dispose(); this.geometries.delete(mesh.geometry); }
      this.add(merged, mat, [0, 0, 0], parent);
    }
  }
  private sky(): DataTexture {
    // A soft sky over snowy ground, with bright bands for the gold and the red paint to catch (reflections only).
    const w = 32, h = 16, pixels = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const sky = y < h / 2, band = x % 8 < 2 ? 40 : 0;
      pixels.set([sky ? 185 + band : 150, sky ? 200 + band : 150, sky ? 225 + band : 155, 255], (y * w + x) * 4);
    }
    const texture = new DataTexture(pixels, w, h, RGBAFormat);
    texture.mapping = EquirectangularReflectionMapping; texture.colorSpace = SRGBColorSpace; texture.needsUpdate = true;
    return texture;
  }
}

function clamp(value: number): number { return Math.max(0, Math.min(1, value)); }
