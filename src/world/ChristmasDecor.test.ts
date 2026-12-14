import { Box3, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { CHRISTMAS_DECOR } from '../config/christmas';
import { CEILING, HOME_BOUNDS } from './home/layout';
import { ChristmasDecor } from './ChristmasDecor';
import { Carolers } from './Carolers';

describe('Christmas decorations (D38)', () => {
  it('a tree with a star, lights, ornaments and presents in the living-room corner; window lights, a wreath, the mantel', () => {
    const decor = new ChristmasDecor();
    expect(decor.visible).toBe(false);
    decor.visible = true;
    decor.object.updateMatrixWorld(true);
    const tree = decor.object.getObjectByName('Christmas tree')!;
    const box = new Box3().setFromObject(tree);
    const t = CHRISTMAS_DECOR.tree;
    // In its corner: inside the living room (walls at x −3.5, z 3), clear of the TV console (x ≥ −0.55), under the ceiling.
    expect(box.min.x).toBeGreaterThan(-3.4);
    expect(box.max.x).toBeLessThan(-0.6);
    expect(box.max.z).toBeLessThan(3);
    expect(box.max.y).toBeLessThan(CEILING - 0.3);
    expect(box.getCenter(new Vector3()).x).toBeCloseTo(t.x, 0);
    expect(decor.object.getObjectByName('Wreath')).toBeDefined();
    expect(decor.object.getObjectsByProperty('name', 'Stocking')).toHaveLength(CHRISTMAS_DECOR.mantel.stockings.length);
    decor.dispose();
  });

  it('the lights twinkle on game time, and only while shown', () => {
    const decor = new ChristmasDecor();
    const bulbs = new Set<MeshBasicMaterial>();
    decor.object.traverse((o) => { if (o instanceof Mesh && o.material instanceof MeshBasicMaterial) bulbs.add(o.material); });
    const first = [...bulbs][0]!;
    const before = first.color.getHex();
    decor.update(0.3);
    expect(first.color.getHex()).toBe(before); // hidden: nothing to do
    decor.visible = true;
    const seen = new Set<number>();
    for (let i = 0; i < 30; i++) { decor.update(0.05); seen.add(first.color.getHex()); }
    expect(seen.size).toBeGreaterThan(3);
    decor.dispose();
  });

  it('releases what it made', () => {
    const decor = new ChristmasDecor();
    const spies: ReturnType<typeof vi.spyOn>[] = [];
    decor.object.traverse((o) => { if (o instanceof Mesh) spies.push(vi.spyOn(o.geometry, 'dispose'), vi.spyOn(o.material as MeshBasicMaterial, 'dispose')); });
    decor.dispose();
    for (const spy of spies) expect(spy).toHaveBeenCalled();
  });
});

describe('snow outside the windows (D38)', () => {
  it('falls only outdoors: every flake outside the house walls, and it moves on game time', () => {
    const decor = new ChristmasDecor();
    const snow = decor.object.getObjectByName('Snow') as unknown as { geometry: import('three').BufferGeometry; material: import('three').ShaderMaterial };
    const position = snow.geometry.attributes.position!;
    expect(position.count).toBeGreaterThan(1000);
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), z = position.getZ(i);
      const indoors = x > HOME_BOUNDS.minX && x < HOME_BOUNDS.maxX && z > HOME_BOUNDS.minZ && z < HOME_BOUNDS.maxZ;
      expect(indoors, `flake ${i} at ${x.toFixed(2)}, ${z.toFixed(2)}`).toBe(false);
    }
    decor.visible = true;
    decor.update(2);
    expect(snow.material.uniforms.time!.value).toBeCloseTo(2);
    decor.dispose();
  });
});

describe('the carolers (D38)', () => {
  it('wait on the doorstep, then sing with the door open (mouths open, notes rising), and go', () => {
    const c = new Carolers();
    c.show(true);
    for (let i = 0; i < 10; i++) c.update(0.1);
    const mouths = () => { let n = 0; c.object.traverse((o) => { if (o instanceof Mesh && o.visible && o.parent?.parent?.parent === c.object) n++; }); return n; };
    const notesShown = () => c.object.children.filter((o) => o instanceof Mesh && o.visible).length;
    expect(notesShown()).toBe(0);
    c.setSinging(true);
    for (let i = 0; i < 20; i++) c.update(0.1);
    expect(c.isSinging).toBe(true);
    expect(notesShown()).toBeGreaterThan(0);
    expect(mouths()).toBeGreaterThan(0);
    // Every part stays child-sized: nothing balloons while they sing.
    c.object.updateMatrixWorld(true);
    const size = new Box3().setFromObject(c.object).getSize(new Vector3());
    expect(size.y).toBeLessThan(2.2);
    expect(Math.max(size.x, size.z)).toBeLessThan(1.4);
    c.show(false);
    expect(c.isSinging).toBe(false);
    c.dispose();
  });
});
