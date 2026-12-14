import { Box3, Mesh, Raycaster, Texture, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { CAR_IDS, CARS, EVERYDAY_CARS } from '../config/cars';
import { GARAGE } from './home/layout';
import { createCar, pickCar, pickChristmasRide } from './cars';
import { GarageView } from './GarageView';
import { familyCarPlate } from './familyCarPlate';

describe('family SUV presentation', () => {
  it('mounts the exact fictional plate on the outside of the rear hatch', () => {
    const car = createCar('family');
    const plate = car.object.getObjectByName('OUTXTIME license plate')!;
    expect(plate.userData.marking).toBe('OUTXTIME');
    car.object.updateMatrixWorld(true);
    const hits = new Raycaster(new Vector3(0, 0.735, -4), new Vector3(0, 0, 1)).intersectObject(car.object, true);
    expect(hits[0]!.object).toBe(plate);
    car.dispose();
  });
  it('wears the owner-requested T badge on its nose and its hatch, on the outside of the body', () => {
    const car = createCar('family');
    car.object.updateMatrixWorld(true);
    for (const [name, from, to] of [['T badge (nose)', 4, -1], ['T badge (hatch)', -4, 1]] as const) {
      const badge = car.object.getObjectByName(name)!;
      expect(badge.userData.marking).toBe('T');
      const y = badge.getWorldPosition(new Vector3()).y;
      const hits = new Raycaster(new Vector3(0, y, from), new Vector3(0, 0, to)).intersectObject(car.object, true);
      expect(hits[0]!.object).toBe(badge);
    }
    car.dispose();
  });
  it('draws the exact unspaced lettering locally, without loading an image', () => {
    const fillText = vi.fn();
    const context = { fillText, fillRect() {}, strokeRect() {}, beginPath() {}, arc() {}, fill() {} };
    const canvas = { width: 0, height: 0, getContext: () => context };
    const createElement = vi.fn().mockReturnValue(canvas);
    vi.stubGlobal('document', { createElement });
    try {
      const texture = familyCarPlate()!;
      expect(createElement).toHaveBeenCalledExactlyOnceWith('canvas');
      expect([canvas.width, canvas.height]).toEqual([512, 256]);
      expect(fillText.mock.calls.map((call) => call[0])).toContain('OUTXTIME');
      expect(texture.image).toBe(canvas);
      texture.dispose();
    } finally { vi.unstubAllGlobals(); }
  });
  it('keeps details batched within moving assemblies and releases all retained resources once', () => {
    const car = createCar('family');
    const geometry = new Set<Mesh['geometry']>();
    const materials = new Set<import('three').Material>();
    let meshes = 0, triangles = 0;
    car.object.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      meshes++; geometry.add(o.geometry);
      triangles += (o.geometry.index?.count ?? o.geometry.attributes.position!.count) / 3;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m);
    });
    expect(meshes).toBeLessThan(80);
    expect(triangles).toBeLessThan(45_000);
    const disposals = [...geometry, ...materials].map((resource) => vi.spyOn(resource, 'dispose'));
    car.dispose();
    for (const dispose of disposals) expect(dispose).toHaveBeenCalledTimes(1);
  });
});

describe('ride car selection', () => {
  it('persists balanced random rounds of all three cars across rides, without depending on the human or dog', () => {
    let saved: string | null = null;
    const storage = { getItem: () => saved, setItem: (_key: string, value: string) => { saved = value; } };
    const random = vi.fn().mockReturnValueOnce(0.9).mockReturnValueOnce(0.1).mockReturnValue(0.7);
    const picks = Array.from({ length: 99 }, () => pickCar(storage, random));
    for (const id of EVERYDAY_CARS) expect(picks.filter((pick) => pick === id)).toHaveLength(33);
    expect(picks).not.toContain('sleigh');
    // Two draws per shuffled round of three.
    expect(random).toHaveBeenCalledTimes(66);
    for (let i = 0; i < picks.length; i += 3) expect(new Set(picks.slice(i, i + 3)).size).toBe(3);
  });
  it("at Christmas, Santa's sleigh is half the rides, evenly (one in every pair); the other half still rotate the three cars", () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    let seed = 1;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const picks = Array.from({ length: 120 }, () => pickChristmasRide(storage, random));
    expect(picks.filter((p) => p === 'sleigh')).toHaveLength(60);
    for (let i = 0; i < picks.length; i += 2) expect(picks.slice(i, i + 2).filter((p) => p === 'sleigh')).toHaveLength(1);
    for (const id of EVERYDAY_CARS) expect(picks.filter((p) => p === id)).toHaveLength(20);
    // Christmas over, with the sleigh's turn still to come: the everyday rotation carries on without it.
    store.set(CARS.storageKey, JSON.stringify(['sleigh', 'kitt']));
    expect(pickCar(storage, random)).toBe('kitt');
    expect(pickCar(storage, random)).not.toBe('sleigh');
    // Blocked storage: still a fair coin, never a broken ride.
    const denied = { getItem: () => { throw new Error('Denied'); }, setItem: () => { throw new Error('Denied'); } };
    expect(CAR_IDS).toContain(pickChristmasRide(denied, () => 0.2));
  });
  it('carries on a saved round, and starts a fresh one from unavailable, denied or corrupt storage', () => {
    let saved: string | null = JSON.stringify(['delorean', 'kitt']);
    const storage = { getItem: () => saved, setItem: (_key: string, value: string) => { saved = value; } };
    expect(pickCar(storage, () => 0.5)).toBe('delorean');
    expect(JSON.parse(saved!)).toEqual(['kitt']);
    expect(pickCar(storage, () => 0.5)).toBe('kitt');
    const fresh = pickCar(null, () => 0.8);
    expect(EVERYDAY_CARS).toContain(fresh);
    expect(CAR_IDS).toContain(fresh);
    const denied = { getItem: () => { throw new Error('Denied'); }, setItem: () => { throw new Error('Denied'); } };
    expect(pickCar(denied, () => 0.8)).toBe(fresh);
    for (const bad of ['{', '["unknown"]', '["family","family"]', '{}', '["family","delorean","kitt","sleigh"]']) {
      expect(pickCar({ getItem: () => bad, setItem: () => {} }, () => 0.8)).toBe(fresh);
    }
  });
});

describe('preparing another ride', () => {
  it('chooses only at boarding, swaps the parked model and disposes the previous car', () => {
    const next = vi.fn().mockReturnValueOnce('delorean').mockReturnValueOnce('family');
    const garage = new GarageView(next);
    const dispose = vi.spyOn(garage.car, 'dispose');
    expect(next).not.toHaveBeenCalled();
    garage.prepareRide();
    expect(next).toHaveBeenCalledTimes(1);
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(garage.car.id).toBe('delorean');
    expect(garage.car.object.parent).toBe(garage.object);
    garage.prepareRide();
    expect(garage.car.id).toBe('family');
    expect(garage.car.object.position.z).toBe(GARAGE.car.z);
    garage.dispose();
  });
});

describe('DeLorean ride presentation', () => {
  it('closes the rear-quarter gaps, rear window surround and cabin bulkhead independently of the gull wings', () => {
    const car = createCar('delorean');
    const body = car.object.getObjectByName('fixed rear body')!;
    const ray = new Raycaster();
    const cast = (from: Vector3, direction: Vector3) => {
      ray.set(from, direction);
      return ray.intersectObject(body, true)[0];
    };
    for (const open of [0, 1]) {
      car.setFalconDoors(open); car.object.updateMatrixWorld(true);
      for (const side of [-1, 1]) {
        for (const [y, z] of [[1.20, -0.76], [1.08, -1.10], [0.91, -1.45]]) {
          const hit = cast(new Vector3(side * 3, y, z), new Vector3(-side, 0, 0));
          expect(hit, `rear quarter remains closed at y=${y}, z=${z}, side=${side}, doors=${open}`).toBeDefined();
          expect(Math.abs(hit.point.x)).toBeGreaterThan(0.7);
        }
        const shoulder = cast(new Vector3(side * 0.94, 3, -1.75), new Vector3(0, -1, 0));
        expect(shoulder?.point.y).toBeGreaterThan(0.8);
      }
      const glass = cast(new Vector3(0, 3, -1.06), new Vector3(0, -1, 0));
      expect(glass?.point.y).toBeGreaterThan(1.05);
      const bulkhead = cast(new Vector3(0, 0.72, -1.15), new Vector3(0, 0, 1));
      expect(bulkhead).toBeDefined();
      expect(((bulkhead.object as Mesh).material as import('three').Material).transparent).toBe(false);
    }
    car.dispose();
  });
  it('has the owner-requested badges and movie registration, never a real private plate', () => {
    const car = createCar('delorean');
    expect(car.object.getObjectByName('DMC grille badge')!.userData.marking).toBe('DMC');
    expect(car.object.getObjectByName('DeLorean rear badge')!.userData.marking).toBe('DeLorean');
    expect(car.object.getObjectByName('OUTATIME license plate')!.userData.marking).toBe('OUTATIME');
    car.dispose();
  });
  it('fits the garage, opens both gull wings upward, independently boards each side and closes without drift', () => {
    const garage = new GarageView('delorean');
    const car = garage.car;
    const bounds = () => { garage.object.updateMatrixWorld(true); return new Box3().setFromObject(car.object); };
    const shut = bounds();
    expect(shut.max.y).toBeLessThan(1.6);
    car.setFalconDoors(1);
    const open = bounds();
    expect(open.max.y).toBeGreaterThan(shut.max.y + 0.4);
    expect(open.max.y).toBeLessThan(GARAGE.ceiling - 0.1);
    expect(open.max.x).toBeLessThan(GARAGE.xMax - 0.1);
    // Closing the passenger boarding command cannot cancel the open-wing greeting.
    car.setPassengerDoor(1); car.setPassengerDoor(0);
    expect(bounds().max.y).toBeCloseTo(open.max.y);
    car.setFalconDoors(0);
    expect(bounds().max.y).toBeCloseTo(shut.max.y);
    car.setDriverDoor(1);
    expect(bounds().max.y).toBeGreaterThan(shut.max.y + 0.4);
    car.setDriverDoor(0);
    expect(bounds().max.y).toBeCloseTo(shut.max.y);
    car.setPassengerWindow(1);
    expect(car.object.getObjectByName('passenger window')!.visible).toBe(false);
    car.setPassengerWindow(0);
    expect(car.object.getObjectByName('passenger window')!.visible).toBe(true);
    expect(car.seats.passenger.y).toBe(CARS.delorean.passenger[1]);
    garage.dispose();
  });
  it('batches detailed static geometry and releases every owned resource exactly once', () => {
    const car = createCar('delorean');
    const geometry = new Set<Mesh['geometry']>();
    const materials = new Set<import('three').Material>();
    let meshes = 0, triangles = 0;
    car.object.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      meshes++; geometry.add(o.geometry);
      triangles += (o.geometry.index?.count ?? o.geometry.attributes.position!.count) / 3;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m);
    });
    expect(meshes).toBeLessThan(62);
    expect(triangles).toBeLessThan(25_000);
    const disposals = [...geometry, ...materials].map((resource) => vi.spyOn(resource, 'dispose'));
    const textures = new Set<Texture>();
    for (const material of materials) for (const value of Object.values(material)) if (value instanceof Texture) textures.add(value);
    const disposeTextures = [...textures].map((texture) => vi.spyOn(texture, 'dispose'));
    car.dispose();
    for (const dispose of disposals) expect(dispose).toHaveBeenCalledTimes(1);
    for (const dispose of disposeTextures) expect(dispose).toHaveBeenCalledTimes(1);
  });
});

describe('the black talking car (KITT homage, D37)', () => {
  it('sweeps its nose scanner and talks with its voice box on game time, frozen by pause', () => {
    const car = createCar('kitt');
    const scanner = car.object.getObjectByName('Scanner') as Mesh<import('three').PlaneGeometry, import('three').ShaderMaterial>;
    const voice = car.object.getObjectByName('Voice box') as Mesh<import('three').PlaneGeometry, import('three').ShaderMaterial>;
    expect(scanner).toBeDefined();
    expect(voice).toBeDefined();
    car.updatePresentation!(3.25);
    expect(scanner.material.uniforms.time!.value).toBe(3.25);
    expect(voice.material.uniforms.time!.value).toBe(3.25);
    // The scanner faces forward from the nose; the voice box faces the seats, between them, below the dash.
    car.object.updateMatrixWorld(true);
    const nose = scanner.getWorldPosition(new Vector3());
    expect(nose.z).toBeGreaterThan(2.2);
    expect(scanner.getWorldDirection(new Vector3()).z).toBeGreaterThan(0.5);
    const box = voice.getWorldPosition(new Vector3());
    expect(Math.abs(box.x)).toBeLessThan(0.05);
    expect(box.z).toBeGreaterThan(car.seats.passenger.z);
    expect(voice.getWorldDirection(new Vector3()).z).toBeLessThan(-0.5);
    car.dispose();
  });
  it('has the dash, console and yoke inside, seen through clear glass, and an Inside view to see them from', () => {
    const car = createCar('kitt');
    for (const name of ['Dash panels', 'Console buttons', 'Steering yoke']) expect(car.object.getObjectByName(name), name).toBeDefined();
    expect(car.cabinView).toBeDefined();
    car.object.updateMatrixWorld(true);
    // From the Inside view's camera, the voice box is straight ahead and nothing solid is in the way.
    const from = new Vector3(...car.cabinView!.pos);
    const voice = car.object.getObjectByName('Voice box')!.getWorldPosition(new Vector3());
    const hits = new Raycaster(from, voice.clone().sub(from).normalize()).intersectObject(car.object, true);
    expect(hits[0]!.object.name).toMatch(/Voice box|Console buttons/);
    car.dispose();
  });
  it('wears a KITT plate on its rear bumper, the first thing seen from behind', () => {
    const car = createCar('kitt');
    const plate = car.object.getObjectByName('KITT license plate')!;
    expect(plate.userData.marking).toBe('KITT');
    car.object.updateMatrixWorld(true);
    const hits = new Raycaster(new Vector3(0, 0.43, -5), new Vector3(0, 0, 1)).intersectObject(car.object, true);
    expect(hits[0]!.object).toBe(plate);
    car.dispose();
  });
  it('fits the garage with both doors swung open, greets with both, boards each side and shuts without drift', () => {
    const garage = new GarageView('kitt');
    const car = garage.car;
    const bounds = () => { garage.object.updateMatrixWorld(true); return new Box3().setFromObject(car.object); };
    const shut = bounds();
    expect(shut.max.y).toBeLessThan(1.4);
    car.setFalconDoors(1);
    const open = bounds();
    expect(open.max.x).toBeGreaterThan(shut.max.x + 0.4);
    expect(open.min.x).toBeLessThan(shut.min.x - 0.4);
    expect(open.max.x).toBeLessThan(GARAGE.xMax - 0.1);
    expect(car.falconDoorsOpen).toBe(1);
    car.setPassengerDoor(1); car.setPassengerDoor(0);
    expect(bounds().max.x).toBeCloseTo(open.max.x);
    car.setFalconDoors(0);
    expect(bounds().max.x).toBeCloseTo(shut.max.x);
    car.setPassengerWindow(1);
    expect(car.object.getObjectByName('passenger window')!.visible).toBe(false);
    car.setPassengerWindow(0);
    expect(car.object.getObjectByName('passenger window')!.visible).toBe(true);
    garage.dispose();
  });
  it('batches its parts and releases every owned resource exactly once', () => {
    const car = createCar('kitt');
    const geometry = new Set<Mesh['geometry']>();
    const materials = new Set<import('three').Material>();
    let meshes = 0, triangles = 0;
    car.object.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      meshes++; geometry.add(o.geometry);
      triangles += (o.geometry.index?.count ?? o.geometry.attributes.position!.count) / 3;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) materials.add(m);
    });
    expect(meshes).toBeLessThan(70);
    expect(triangles).toBeLessThan(30_000);
    const disposals = [...geometry, ...materials].map((resource) => vi.spyOn(resource, 'dispose'));
    car.dispose();
    for (const dispose of disposals) expect(dispose).toHaveBeenCalledTimes(1);
  });
});

describe("Santa's sleigh (D38)", () => {
  it('its reindeer prance when it moves in and out of the Garage, and stand still when it stops', () => {
    const car = createCar('sleigh');
    // Each reindeer: its root > its body > four leg pivots (groups).
    const legs: import('three').Object3D[] = [];
    car.object.traverse((o) => { if (!(o instanceof Mesh) && o.parent?.parent?.name.includes('eindeer')) legs.push(o); });
    expect(legs.length).toBe(16);
    car.setMotion!(0);
    for (let t = 0; t < 2; t += 1 / 30) car.updatePresentation!(t);
    let still = 0;
    for (let t = 2; t < 3; t += 1 / 30) { car.updatePresentation!(t); for (const leg of legs) still = Math.max(still, Math.abs(leg.rotation.x)); }
    car.setMotion!(1.2);
    let prancing = 0;
    for (let t = 3; t < 5; t += 1 / 30) { car.updatePresentation!(t); for (const leg of legs) prancing = Math.max(prancing, Math.abs(leg.rotation.x)); }
    expect(still).toBeLessThan(0.1);
    expect(prancing).toBeGreaterThan(0.5);
    car.dispose();
  });
});
