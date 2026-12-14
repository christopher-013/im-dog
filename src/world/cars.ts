import { CAR_IDS, CARS, CHRISTMAS_RIDES, EVERYDAY_CARS, type CarId } from '../config/cars';
import { DeLoreanCar } from './DeLoreanCar';
import { FamilyCar } from './FamilyCar';
import { KittCar } from './KittCar';
import { SleighCar } from './SleighCar';
import type { RideCar } from './RideCar';

type CarStorage = Pick<Storage, 'getItem' | 'setItem'> | null;

/** A fresh round: every one of `cars` once, in random order (Fisher–Yates). */
function shuffled(random: () => number, cars: readonly CarId[]): CarId[] {
  const ids: CarId[] = [...cars];
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  }
  return ids;
}

/**
 * Each shuffled round has every one of `cars` once (the everyday three; at Christmas the sleigh too); boarding
 * consumes one, never a scene change. A saved round's cars that aren't in `cars` now (the sleigh once Christmas is
 * over) are dropped from it.
 */
export function pickCar(storage: CarStorage, random: () => number = Math.random, cars: readonly CarId[] = EVERYDAY_CARS): CarId {
  let remaining: CarId[] = [];
  try {
    const saved: unknown = JSON.parse(storage?.getItem(CARS.storageKey) ?? 'null');
    // A round's leftovers: fewer than all the cars, each known and none twice.
    if (Array.isArray(saved) && saved.length < CAR_IDS.length && new Set(saved).size === saved.length && saved.every((id) => CAR_IDS.includes(id))) {
      remaining = (saved as CarId[]).filter((id) => cars.includes(id));
    }
  } catch { /* Blocked storage or an old/corrupt save: start a fresh round. */ }
  if (!remaining.length) remaining = shuffled(random, cars);
  const next = remaining.shift()!;
  try { storage?.setItem(CARS.storageKey, JSON.stringify(remaining)); } catch { /* A fair random pick still works. */ }
  return next;
}

/**
 * At Christmas: the sleigh every other ride on average, evenly (owner, 2026-12-14: "make the sleigh the ride for 50%
 * of the time"). Rides go in shuffled pairs, one the sleigh and one an everyday car (from their own rotation, so the
 * three still take even turns between them).
 */
export function pickChristmasRide(storage: CarStorage, random: () => number = Math.random): CarId {
  let pair: ('sleigh' | 'car')[] = [];
  try {
    const saved: unknown = JSON.parse(storage?.getItem(CHRISTMAS_RIDES.sleighKey) ?? 'null');
    if (Array.isArray(saved) && saved.length === 1 && (saved[0] === 'sleigh' || saved[0] === 'car')) pair = saved;
  } catch { /* Start a fresh pair. */ }
  if (!pair.length) pair = random() < 0.5 ? ['sleigh', 'car'] : ['car', 'sleigh'];
  const next = pair.shift()!;
  try { storage?.setItem(CHRISTMAS_RIDES.sleighKey, JSON.stringify(pair)); } catch { /* A fair coin still works. */ }
  return next === 'sleigh' ? 'sleigh' : pickCar(storage, random, EVERYDAY_CARS);
}

/**
 * The next ride's car (`christmas`: the sleigh half the time). A local visual-test override does not consume a
 * saved turn. No identity or network data is stored.
 */
export function nextRideCar(christmas = false): CarId {
  if (import.meta.env.DEV && typeof location !== 'undefined') {
    const override = new URLSearchParams(location.search).get('car');
    if ((CAR_IDS as readonly string[]).includes(override ?? '')) return override as CarId;
  }
  let storage: CarStorage = null;
  try { storage = typeof localStorage === 'undefined' ? null : localStorage; } catch { /* Private browsing. */ }
  return christmas ? pickChristmasRide(storage) : pickCar(storage);
}

export function createCar(id: CarId): RideCar {
  return id === 'delorean' ? new DeLoreanCar() : id === 'kitt' ? new KittCar() : id === 'sleigh' ? new SleighCar() : new FamilyCar();
}
