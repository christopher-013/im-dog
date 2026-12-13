import {
  BackSide,
  BufferAttribute,
  Color,
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  FrontSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  Vector3,
  type Material,
  type Object3D,
} from 'three';
import type { MokeVisual } from './MokeVisual';

/**
 * The holiday costumes: for Halloween (Phase 6, D30) and Christmas (D38), one of each for each dog, in
 * `config/dogs.ts`.
 */
export type CostumeKind = 'pumpkin' | 'cape' | 'witchHat' | 'santa' | 'reindeer' | 'elf';

/**
 * A Halloween costume: presentation only, hung on the dog visual's sockets (`attachments.back` and `.head`), so it
 * moves and turns with him and never touches his size, body or gameplay (D14). A visual without a socket (a
 * `moke.glb` without `socket_head`) simply goes without that part. Built in code; no assets.
 */
export class DogCostume {
  /** Rides on his back socket (a pumpkin suit, a cape). */
  private readonly back = new Group();
  /** Sits on his head socket (the pumpkin's stem, a witch hat, a Santa hat, antlers). */
  private readonly head = new Group();
  /** At the front of his collar (a jingle bell, a scarf's knot). */
  private readonly collar = new Group();
  /** At his mouth (a reindeer's red nose, just above it). */
  private readonly mouth = new Group();
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];

  constructor(readonly kind: CostumeKind) {
    this.back.name = `costume_${kind}_back`;
    this.head.name = `costume_${kind}_head`;
    this.collar.name = `costume_${kind}_collar`;
    this.mouth.name = `costume_${kind}_mouth`;
    if (kind === 'pumpkin') this.buildPumpkin();
    else if (kind === 'cape') this.buildCape();
    else if (kind === 'witchHat') this.buildWitchHat();
    else if (kind === 'santa') this.buildSanta();
    else if (kind === 'reindeer') this.buildReindeer();
    else this.buildElf();
  }

  /** Puts it on `visual` (taking it off whatever wore it before). */
  wear(visual: MokeVisual): void {
    this.takeOff();
    if (this.back.children.length > 0) visual.attachments.back?.add(this.back);
    if (this.head.children.length > 0) visual.attachments.head?.add(this.head);
    if (this.collar.children.length > 0) visual.attachments.collar?.add(this.collar);
    if (this.mouth.children.length > 0) visual.attachments.mouth.add(this.mouth);
  }

  takeOff(): void {
    for (const part of [this.back, this.head, this.collar, this.mouth]) part.removeFromParent();
  }

  /** Worn parts, for tests and checks. */
  get worn(): Object3D[] {
    return [this.back, this.head, this.collar, this.mouth].filter((part) => part.parent !== null);
  }

  dispose(): void {
    this.takeOff();
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
  }

  // ---- the costumes. Socket space: +z forward (his nose), +y up. The back socket sits on top of his back,
  // 0.305 m up and 0.02 m behind his middle; the body's fur is about 0.1 m round there.

  /** Moke: a ribbed orange pumpkin suit round his middle, and a little green stem and leaf on his head. */
  private buildPumpkin(): void {
    const orange = this.material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));
    const green = this.material(new MeshStandardMaterial({ color: '#4f7a2c', roughness: 0.8 }));
    const shell = this.geometry(ribbedShell(0.122, 0.108, 0.16, 8));
    const suit = this.mesh(shell, orange, this.back, [0, -0.088, 0.008]);
    suit.name = 'pumpkin suit';
    // The stem and a curly leaf on his head.
    const stem = this.geometry(new CylinderGeometry(0.008, 0.012, 0.03, 8));
    this.mesh(stem, green, this.head, [0, 0.012, 0], undefined, [0.25, 0, 0.15]);
    const leaf = this.geometry(new SphereGeometry(1, 10, 6));
    this.mesh(leaf, green, this.head, [0.022, 0.006, -0.004], [0.02, 0.004, 0.012], [0, 0.4, -0.3]);
    const curl = this.geometry(new TorusGeometry(0.011, 0.0022, 6, 16, Math.PI * 1.5));
    this.mesh(curl, green, this.head, [-0.016, 0.012, 0.006], undefined, [Math.PI / 2, 0, 0.6]);
  }

  /** Dougie: a black vampire cape with a red lining over his back, with a tall stand-up collar at the neck. */
  private buildCape(): void {
    const black = this.material(new MeshStandardMaterial({ color: '#221c2b', roughness: 0.4, metalness: 0.1, side: FrontSide }));
    const red = this.material(new MeshStandardMaterial({ color: '#b3122a', roughness: 0.45, side: BackSide }));
    const gold = this.material(new MeshStandardMaterial({ color: '#d4a23a', metalness: 0.6, roughness: 0.35 }));
    // Draped over his back from the neck to the rump: narrow at the shoulders, flaring wide behind.
    const drape = this.geometry(capeGeometry());
    for (const material of [black, red]) {
      const cape = this.mesh(drape, material, this.back, [0, -0.07, 0]);
      cape.name = 'cape';
    }
    // The stand-up collar behind his neck: a short open ring, black outside and red inside.
    const collar = this.geometry(new CylinderGeometry(0.075, 0.06, 0.07, 18, 1, true, Math.PI * 0.55, Math.PI * 0.9));
    for (const material of [black, red]) this.mesh(collar, material, this.back, [0, 0.015, 0.1], undefined, [-0.35, 0, 0]);
    // A gold clasp at the front of the collar, where the cape fastens.
    const clasp = this.geometry(new SphereGeometry(0.011, 10, 8));
    this.mesh(clasp, gold, this.back, [0, -0.005, 0.118]);
  }

  /** Nori: a black witch's hat with a purple band, a gold buckle and a bent tip, tipped jauntily to one side. */
  private buildWitchHat(): void {
    const black = this.material(new MeshStandardMaterial({ color: '#1d1626', roughness: 0.7, side: DoubleSide }));
    const purple = this.material(new MeshStandardMaterial({ color: '#7a3db8', roughness: 0.6 }));
    const gold = this.material(new MeshStandardMaterial({ color: '#e0b440', metalness: 0.5, roughness: 0.35 }));
    const hat = new Group();
    hat.name = 'witch hat';
    hat.rotation.set(-0.12, 0, 0.22);
    hat.position.set(0.006, 0.0, -0.006);
    this.head.add(hat);
    const brim = this.geometry(new CylinderGeometry(0.088, 0.088, 0.005, 28));
    this.mesh(brim, black, hat, [0, 0.003, 0]);
    const crown = this.geometry(new CylinderGeometry(0.03, 0.052, 0.075, 20));
    this.mesh(crown, black, hat, [0, 0.04, 0]);
    const tip = this.geometry(new ConeGeometry(0.03, 0.06, 16));
    this.mesh(tip, black, hat, [-0.012, 0.096, -0.004], undefined, [0, 0, 0.55]);
    const band = this.geometry(new CylinderGeometry(0.0505, 0.053, 0.014, 20));
    this.mesh(band, purple, hat, [0, 0.013, 0]);
    const buckle = this.geometry(new BoxGeometry(0.016, 0.012, 0.004));
    this.mesh(buckle, gold, hat, [0, 0.013, 0.053]);
  }

  // ---- Christmas (D38)

  /** Moke: Santa's red suit with white fur trim, a black belt and gold buckle, and a floppy Santa hat. */
  private buildSanta(): void {
    const red = this.material(new MeshStandardMaterial({ color: '#c8102e', roughness: 0.75 }));
    const white = this.material(new MeshStandardMaterial({ color: '#fbf8f2', roughness: 0.95 }));
    const black = this.material(new MeshStandardMaterial({ color: '#17141a', roughness: 0.45 }));
    const gold = this.material(new MeshStandardMaterial({ color: '#e3b23c', metalness: 0.6, roughness: 0.3 }));
    // The suit: a smooth red shell round his middle (the pumpkin suit's size, so it sits the same).
    const suit = this.mesh(this.geometry(new SphereGeometry(1, 40, 20).rotateX(Math.PI / 2)), red, this.back, [0, -0.088, 0.008], [0.124, 0.11, 0.16]);
    suit.name = 'santa suit';
    // White fur trim round its front and back edges, and the belt round his middle with its buckle on top.
    const ring = this.geometry(new TorusGeometry(1, 0.14, 8, 32));
    for (const z of [0.128, -0.128]) this.mesh(ring, white, this.back, [0, -0.088, 0.008 + z], [0.078, 0.069, 0.12]);
    this.mesh(ring, black, this.back, [0, -0.088, 0.008], [0.126, 0.112, 0.09]);
    this.mesh(this.geometry(new BoxGeometry(0.034, 0.008, 0.03)), gold, this.back, [0, 0.026, 0.008]);
    this.mesh(this.geometry(new BoxGeometry(0.02, 0.009, 0.016)), black, this.back, [0, 0.028, 0.008]);
    // The hat: a red cone flopping back over to one side, a white fur brim and a pom-pom.
    const hat = new Group();
    hat.name = 'santa hat';
    hat.rotation.set(-0.25, 0, 0.18);
    this.head.add(hat);
    this.mesh(this.geometry(new TorusGeometry(0.055, 0.016, 8, 24)), white, hat, [0, 0.008, 0], undefined, [Math.PI / 2, 0, 0]);
    this.mesh(this.geometry(new ConeGeometry(0.052, 0.07, 20, 1, true)), red, hat, [0, 0.043, 0]);
    const tip = new Group();
    tip.position.set(0, 0.076, 0);
    tip.rotation.set(-1.0, 0, 0.35);
    hat.add(tip);
    this.mesh(this.geometry(new ConeGeometry(0.024, 0.07, 16)), red, tip, [0, 0.03, 0]);
    this.mesh(this.geometry(new SphereGeometry(0.019, 12, 10)), white, tip, [0, 0.068, 0]);
  }

  /** Dougie: reindeer antlers, a shiny red nose, and a gold jingle bell on a red bow at his collar. */
  private buildReindeer(): void {
    const antler = this.material(new MeshStandardMaterial({ color: '#9a6a3c', roughness: 0.8 }));
    const red = this.material(new MeshStandardMaterial({ color: '#e0141b', emissive: '#ff2418', emissiveIntensity: 0.6, roughness: 0.25 }));
    const bow = this.material(new MeshStandardMaterial({ color: '#c8102e', roughness: 0.6 }));
    const gold = this.material(new MeshStandardMaterial({ color: '#e3b23c', metalness: 0.7, roughness: 0.3 }));
    // Antlers, one either side: a beam up and out, and two tines.
    for (const side of [-1, 1]) {
      const beam = this.geometry(tube([[side * 0.03, 0.0, 0], [side * 0.05, 0.04, -0.005], [side * 0.075, 0.075, -0.012], [side * 0.085, 0.105, -0.02]], 0.0075));
      this.mesh(beam, antler, this.head, [0, 0, 0]).name = 'antler';
      this.mesh(this.geometry(tube([[side * 0.052, 0.042, -0.005], [side * 0.04, 0.072, 0.012]], 0.0055)), antler, this.head, [0, 0, 0]);
      this.mesh(this.geometry(tube([[side * 0.075, 0.075, -0.012], [side * 0.1, 0.09, 0.0]], 0.005)), antler, this.head, [0, 0, 0]);
    }
    // The red nose, just above and in front of his mouth.
    this.mesh(this.geometry(new SphereGeometry(0.019, 14, 10)), red, this.mouth, [0, 0.035, 0.012]).name = 'red nose';
    // The bell and its bow at the front of his collar.
    this.mesh(this.geometry(new SphereGeometry(0.017, 12, 10)), gold, this.collar, [0, -0.02, 0.012]).name = 'jingle bell';
    for (const side of [-1, 1]) this.mesh(this.geometry(new ConeGeometry(0.014, 0.03, 10)), bow, this.collar, [side * 0.016, 0.0, 0.01], undefined, [0, 0, side * Math.PI / 2]);
    this.mesh(this.geometry(new SphereGeometry(0.008, 8, 6)), bow, this.collar, [0, 0, 0.012]);
  }

  /** Nori: a green elf hat with a red-and-white band and a bell on its curling tip, and a striped scarf. */
  private buildElf(): void {
    const green = this.material(new MeshStandardMaterial({ color: '#1f8a3a', roughness: 0.7, side: DoubleSide }));
    const red = this.material(new MeshStandardMaterial({ color: '#c8102e', roughness: 0.65 }));
    const white = this.material(new MeshStandardMaterial({ color: '#f7f4ee', roughness: 0.9 }));
    const gold = this.material(new MeshStandardMaterial({ color: '#e3b23c', metalness: 0.7, roughness: 0.3 }));
    const hat = new Group();
    hat.name = 'elf hat';
    hat.rotation.set(-0.15, 0, -0.2);
    this.head.add(hat);
    // The band: red and white rings, then the tall green cone curling over at its tip, a bell on the end.
    const ring = this.geometry(new TorusGeometry(0.05, 0.009, 8, 24));
    this.mesh(ring, red, hat, [0, 0.006, 0], undefined, [Math.PI / 2, 0, 0]);
    this.mesh(ring, white, hat, [0, 0.022, 0], [0.97, 0.97, 0.97], [Math.PI / 2, 0, 0]);
    this.mesh(this.geometry(new ConeGeometry(0.048, 0.1, 20, 1, true)), green, hat, [0, 0.063, 0]);
    const tip = new Group();
    tip.position.set(0, 0.11, 0);
    tip.rotation.set(0.2, 0, -1.1);
    hat.add(tip);
    this.mesh(this.geometry(new ConeGeometry(0.014, 0.06, 12)), green, tip, [0, 0.025, 0]);
    this.mesh(this.geometry(new SphereGeometry(0.012, 10, 8)), gold, tip, [0, 0.058, 0]).name = 'elf bell';
    // The scarf's knot at the front of her collar, and its two striped tails hanging down.
    this.mesh(this.geometry(new SphereGeometry(0.016, 10, 8)), red, this.collar, [0, 0, 0.01]);
    for (const [side, i] of [[-1, 0], [1, 1]] as const) {
      for (let k = 0; k < 4; k++) {
        this.mesh(this.geometry(new BoxGeometry(0.024, 0.016, 0.006)), (k + i) % 2 === 0 ? red : white, this.collar,
          [side * 0.012, -0.02 - k * 0.016, 0.014], undefined, [0, 0, side * 0.15]).name = 'scarf';
      }
    }
  }

  private mesh(
    geometry: BufferGeometry,
    material: Material,
    parent: Object3D,
    at: [number, number, number],
    scale?: [number, number, number],
    rotation?: [number, number, number],
  ): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...at);
    if (scale) mesh.scale.set(...scale);
    if (rotation) mesh.rotation.set(...rotation);
    mesh.castShadow = true;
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

/** A thin curved tube through `points` (antlers). */
function tube(points: [number, number, number][], radius: number): BufferGeometry {
  return new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), Math.max(4, points.length * 4), radius, 6, false);
}

/**
 * A cape (in back-socket space, its middle at the origin): an open sleeve over his back, from the neck (+z) to past
 * his rump (−z), its cross-section widening from his shoulders to a full flare at the back, hanging lower behind,
 * with a softly scalloped hem.
 */
function capeGeometry(): BufferGeometry {
  // Angle π is the top once the tube lies along him (rotated round x): the arc is centred there.
  const geometry = new CylinderGeometry(1, 1, 1, 28, 8, true, Math.PI * 0.42, Math.PI * 1.16);
  const position = geometry.attributes.position!;
  const halfArc = Math.PI * 0.58;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const t = 0.5 - y; // 0 at the neck, 1 at the back
    const r = 0.1 + 0.055 * t;
    // How far round from the top (0) toward either hem (1).
    const side = Math.abs(Math.PI - ((Math.atan2(x, z) + Math.PI * 2) % (Math.PI * 2))) / halfArc;
    const hem = side > 0.95 ? 0.012 * Math.sin(t * Math.PI * 5) : 0;
    // (z here becomes down once the tube is turned: adding to it lowers the back.)
    position.setXYZ(i, x * r, 0.29 * y, z * r + hem + 0.03 * t * t);
  }
  geometry.rotateX(Math.PI / 2);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * A pumpkin's shape: an ellipsoid (radii x, y, z along his body) with `ribs` round lobes running along it, parted by
 * narrow, darker grooves (vertex colours), which fade out toward the front and back ends.
 */
function ribbedShell(rx: number, ry: number, rz: number, ribs: number): BufferGeometry {
  // The sphere's poles turned onto the z axis, so its rings run round his body.
  const geometry = new SphereGeometry(1, 64, 28).rotateX(Math.PI / 2);
  const position = geometry.attributes.position!;
  const colors = new Float32Array(position.count * 3);
  const lit = new Color('#f27f1b'), dark = new Color('#b4500a'), c = new Color();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const ends = 1 - z * z;
    const groove = Math.pow(1 - Math.abs(Math.sin((Math.atan2(y, x) * ribs) / 2)), 4) * ends;
    const r = 1 - 0.12 * groove;
    position.setXYZ(i, x * rx * r, y * ry * r, z * rz);
    c.copy(lit).lerp(dark, Math.min(1, groove * 1.6));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
