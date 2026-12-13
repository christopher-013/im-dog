/**
 * Christmas (D38): the decorations and the carolers at the front door. When it's on is `config/seasons.ts`. Metres
 * and seconds; game coordinates (x east, z south).
 */
export const CHRISTMAS_VISIT = {
  /** The door stays open while they sing the whole carol (`AUDIO.carolTune`, 9.6 s). */
  singTime: 10.2,
  lines: {
    coming: 'Carolers at the door! Coming, Moke!',
    atDoor: 'Carolers! Merry Christmas! What a lovely song!',
    after: 'Merry Christmas, everyone! Thank you for singing!',
  },
} as const;

/**
 * The decorations: on top of furniture, on walls or tucked into corners (no colliders, like Halloween's). Off outside
 * Christmas.
 */
export const CHRISTMAS_DECOR = {
  /**
   * The tree: in the living room's corner between the TV console and the front door, its skirt and presents round it.
   * `height` to the star's base; `radius` of its lowest branches.
   */
  tree: { x: -1.25, z: 2.5, height: 1.7, radius: 0.42 },
  /** Coloured string lights across the living room's window (where Halloween's bats hang). */
  lights: { from: { x: -3.42, z: -0.85 }, to: { x: -3.42, z: 1.05 }, y: 2.28, sag: 0.16, bulbs: 14 },
  /** A wreath on the wall above the front door (facing into the room, +x; the door's 2.05 m tall). */
  wreath: { x: -3.43, y: 2.37, z: 2.1, radius: 0.15 },
  /** The family-room mantel: a garland along its front edge, and three stockings hanging from it. */
  mantel: { x: 14.55, y: 1.38, z: 5.12, length: 1.9, stockings: [-0.62, 0, 0.62], front: 0.13 },
  /** How the tree's lights twinkle (cycles a second). */
  twinkle: 1.3,
} as const;
