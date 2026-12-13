import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  type Material,
  type Object3D,
} from 'three';

interface Singer {
  readonly root: Group;
  /** The mouth: a little round "o" while they sing, a smile when they don't. */
  readonly mouth: Mesh;
  readonly smile: Mesh;
  readonly phase: number;
}

/** How many music notes float up while they sing (they cycle). */
const NOTES = 6;

/**
 * The carolers (Christmas, D38): three children on the doorstep in winter coats, scarves and knitted hats, each with
 * a red songbook. Presentation only, like the trick-or-treaters: they wait swaying, and once the door opens they
 * sing (mouths open, swaying in time, music notes rising over them; the song itself is the game's `carol` sound).
 * Built in code; original designs.
 */
export class Carolers {
  readonly object = new Group();
  private readonly singers: Singer[] = [];
  private readonly notes: Mesh[] = [];
  private readonly noteMaterial: MeshBasicMaterial;
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private time = 0;
  private singing = 0;
  private singingNow = false;

  constructor() {
    this.object.name = 'Carolers';
    this.object.visible = false;
    // Side by side across the doorstep, facing the door (+z in their own space).
    this.singers.push(this.singer(-0.32, 0, { coat: '#c8102e', scarf: '#f4f1ea', hat: '#2f9e5b', hair: '#3a2a22', tall: 1.0 }));
    this.singers.push(this.singer(0.0, 1.4, { coat: '#1f5fa8', scarf: '#c8102e', hat: '#c8102e', hair: '#6b3b1f', tall: 1.08 }));
    this.singers.push(this.singer(0.31, 2.6, { coat: '#2f7a3f', scarf: '#e3b23c', hat: '#f4f1ea', hair: '#1c1412', tall: 0.94 }));
    this.noteMaterial = this.material(new MeshBasicMaterial({ color: '#2b2333', transparent: true, opacity: 0, side: DoubleSide, depthWrite: false }));
    const note = this.geometry(noteGeometry());
    for (let i = 0; i < NOTES; i++) {
      const mesh = new Mesh(note, this.noteMaterial);
      mesh.scale.setScalar(0.09);
      this.object.add(mesh);
      this.notes.push(mesh);
    }
  }

  /** On the doorstep or gone. */
  show(on: boolean): void {
    this.object.visible = on;
    if (!on) this.singingNow = false;
  }

  /** The door's open: they sing. */
  setSinging(on: boolean): void {
    this.singingNow = on;
  }

  get isSinging(): boolean {
    return this.singingNow;
  }

  update(dt: number): void {
    if (!this.object.visible) return;
    this.time += dt;
    this.singing += ((this.singingNow ? 1 : 0) - this.singing) * Math.min(1, dt * 4);
    for (const s of this.singers) {
      const t = this.time * 1.6 + s.phase;
      // A gentle sway, side to side in time once they're singing.
      s.root.rotation.z = Math.sin(t) * (0.03 + 0.05 * this.singing);
      s.root.position.y = Math.max(0, Math.sin(t * 2)) * 0.012 * this.singing;
      const open = this.singing * (0.6 + 0.4 * Math.abs(Math.sin(this.time * 7 + s.phase)));
      s.mouth.visible = open > 0.15;
      // An "o": round and open, wider as the note swells (its size is tiny: it's a scaled unit sphere).
      s.mouth.scale.set(0.012 + 0.01 * open, 0.014 + 0.016 * open, 0.008);
      s.smile.visible = !s.mouth.visible;
    }
    // Music notes rising over them, fading in and out.
    this.noteMaterial.opacity = 0.85 * this.singing;
    this.notes.forEach((n, i) => {
      const k = (this.time * 0.35 + i / NOTES) % 1;
      n.position.set(Math.sin(i * 2.4) * 0.35 + Math.sin(this.time + i) * 0.05, 1.3 + k * 0.6, 0.1);
      n.rotation.z = Math.sin(this.time * 2 + i) * 0.25;
      n.visible = this.singing > 0.05;
    });
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }

  // ---- a caroler (in their own space: +z toward the door, standing at the origin)

  private singer(x: number, phase: number, look: { coat: string; scarf: string; hat: string; hair: string; tall: number }): Singer {
    const holder = new Group();
    holder.position.set(x, 0, 0);
    holder.scale.setScalar(look.tall);
    this.object.add(holder);
    const root = new Group();
    holder.add(root);
    const coat = this.material(new MeshStandardMaterial({ color: look.coat, roughness: 0.8 }));
    const scarf = this.material(new MeshStandardMaterial({ color: look.scarf, roughness: 0.85 }));
    const hat = this.material(new MeshStandardMaterial({ color: look.hat, roughness: 0.9 }));
    const white = this.material(new MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.95 }));
    const boots = this.material(new MeshStandardMaterial({ color: '#3a2a22', roughness: 0.6 }));
    const trousers = this.material(new MeshStandardMaterial({ color: '#2b2f3a', roughness: 0.8 }));
    const skin = this.material(new MeshStandardMaterial({ color: '#e2a982', roughness: 0.75 }));
    const hair = this.material(new MeshStandardMaterial({ color: look.hair, roughness: 0.85 }));
    const dark = this.material(new MeshStandardMaterial({ color: '#241a16', roughness: 0.5 }));
    const cheek = this.material(new MeshStandardMaterial({ color: '#e98a7f', roughness: 0.8 }));
    const book = this.material(new MeshStandardMaterial({ color: '#a3141f', roughness: 0.6 }));
    const pages = this.material(new MeshStandardMaterial({ color: '#f7f1e0', roughness: 0.9 }));
    // Legs and boots.
    const leg = this.geometry(new CapsuleGeometry(0.04, 0.22, 4, 8));
    for (const side of [-1, 1]) {
      this.mesh(leg, trousers, root, [side * 0.06, 0.17, 0]);
      this.mesh(this.geometry(new BoxGeometry(0.08, 0.07, 0.13)), boots, root, [side * 0.06, 0.035, 0.02]);
    }
    // A puffy winter coat, flared, with a white trim at the hem; the scarf round the neck with a tail.
    this.mesh(this.geometry(new CylinderGeometry(0.12, 0.19, 0.46, 18)), coat, root, [0, 0.55, 0]);
    this.mesh(this.geometry(new TorusGeometry(0.185, 0.02, 6, 20)), white, root, [0, 0.33, 0], undefined, [Math.PI / 2, 0, 0]);
    this.mesh(this.geometry(new TorusGeometry(0.085, 0.035, 8, 18)), scarf, root, [0, 0.77, 0], undefined, [Math.PI / 2, 0, 0]);
    this.mesh(this.geometry(new BoxGeometry(0.06, 0.18, 0.025)), scarf, root, [0.06, 0.66, 0.12], undefined, [0.1, 0, 0.12]);
    // The head: a round smiling face with rosy cheeks, hair peeking out under a knitted hat with a bobble.
    const y = 0.9;
    this.mesh(this.geometry(new SphereGeometry(0.115, 20, 16)), skin, root, [0, y, 0]);
    this.mesh(this.geometry(new SphereGeometry(0.12, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)), hair, root, [0, y + 0.005, -0.012], undefined, [-0.3, 0, 0]);
    this.mesh(this.geometry(new SphereGeometry(0.122, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42)), hat, root, [0, y + 0.02, 0], undefined, [-0.12, 0, 0]);
    this.mesh(this.geometry(new TorusGeometry(0.11, 0.022, 6, 20)), white, root, [0, y + 0.045, -0.005], undefined, [Math.PI / 2 - 0.12, 0, 0]);
    this.mesh(this.geometry(new SphereGeometry(0.035, 10, 8)), white, root, [0, y + 0.14, -0.02]);
    const eye = this.geometry(new SphereGeometry(0.013, 10, 8));
    for (const side of [-1, 1]) this.mesh(eye, dark, root, [side * 0.042, y + 0.012, 0.104]);
    for (const side of [-1, 1]) this.mesh(this.geometry(new SphereGeometry(1, 10, 6)), cheek, root, [side * 0.065, y - 0.025, 0.088], [0.022, 0.012, 0.008]);
    const mouth = this.mesh(this.geometry(new SphereGeometry(1, 12, 8)), dark, root, [0, y - 0.04, 0.106], [0.018, 0.022, 0.008]);
    const smile = this.mesh(this.geometry(new TorusGeometry(0.03, 0.006, 6, 14, Math.PI)), dark, root, [0, y - 0.03, 0.105], undefined, [0, 0, Math.PI]);
    // Both arms forward, holding an open songbook in front of them.
    for (const side of [-1, 1]) {
      const arm = this.mesh(this.geometry(new CapsuleGeometry(0.032, 0.17, 4, 8)), coat, root, [side * 0.12, 0.6, 0.08], undefined, [-1.1, 0, side * 0.35]);
      arm.name = 'arm';
      this.mesh(this.geometry(new SphereGeometry(0.033, 10, 8)), skin, root, [side * 0.07, 0.56, 0.2]);
    }
    const songbook = new Group();
    songbook.position.set(0, 0.6, 0.21);
    songbook.rotation.x = -0.5;
    root.add(songbook);
    for (const side of [-1, 1]) {
      this.mesh(this.geometry(new BoxGeometry(0.1, 0.13, 0.008)), book, songbook, [side * 0.05, 0, 0], undefined, [0, side * -0.25, 0]);
      this.mesh(this.geometry(new BoxGeometry(0.09, 0.12, 0.004)), pages, songbook, [side * 0.048, 0, 0.006], undefined, [0, side * -0.25, 0]);
    }
    return { root, mouth, smile, phase };
  }

  private mesh(geometry: BufferGeometry, material: Material, parent: Object3D, at: [number, number, number], scale?: [number, number, number], rotation?: [number, number, number]): Mesh {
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

/** A quaver (unit size, in the x–y plane): an oval head, a stem and a flag. */
function noteGeometry(): BufferGeometry {
  const shapes: Shape[] = [];
  const head = new Shape();
  head.absellipse(0, 0, 0.32, 0.22, 0, Math.PI * 2, false, -0.4);
  shapes.push(head);
  const stem = new Shape();
  stem.moveTo(0.24, 0.05); stem.lineTo(0.32, 0.05); stem.lineTo(0.32, 1.0); stem.lineTo(0.24, 1.0); stem.closePath();
  shapes.push(stem);
  const flag = new Shape();
  flag.moveTo(0.32, 1.0); flag.quadraticCurveTo(0.65, 0.75, 0.55, 0.45); flag.quadraticCurveTo(0.55, 0.7, 0.32, 0.8); flag.closePath();
  shapes.push(flag);
  return new ShapeGeometry(shapes);
}
