// Map of the island. 1 unit ≈ 1 metre. The camera looks from +x +y +z,
// so "front" faces point toward +z (doors face the camera).

export const HALF = 11.2 // walkable half-size of the island

export const STATIONS = [
  {
    id: 'about',
    route: '/about',
    name: 'Greenhouse',
    label: 'About me',
    pos: [-6, 0, -5.5],
    door: [-6, 0, -3.2],
    labelY: 4.4,
  },
  {
    id: 'projects',
    route: '/projects',
    name: 'Workshop',
    label: 'Projects',
    pos: [5.5, 0, -6],
    door: [5.5, 0, -3.6],
    labelY: 4.8,
  },
  {
    id: 'contact',
    route: '/contact',
    name: 'Post cottage',
    label: 'Contact',
    pos: [-6.5, 0, 5],
    door: [-6.5, 0, 7.1],
    labelY: 4.2,
  },
  {
    id: 'home',
    route: '/',
    name: 'Welcome sign',
    label: 'Home',
    pos: [1.5, 0, 9.4],
    door: [1.5, 0, 8.2],
    labelY: 2.9,
  },
]

export const STATION_RADIUS = 1.7 // how close to the door you need to be

export const PLAZA = { pos: [0, 0, 0], radius: 2.4 }
export const POND = { pos: [6, 0, 5], radius: 2.3 }

// round obstacles the gardener can't walk through: [x, z, radius]
export const TREES = [
  { pos: [-10, -9.6], kind: 'round', s: 1.1 },
  { pos: [-2.2, -9.8], kind: 'pine', s: 1 },
  { pos: [0.6, -8.4], kind: 'blossom', s: 1.1 },
  { pos: [10, -9.8], kind: 'pine', s: 1.2 },
  { pos: [10.1, -2.4], kind: 'round', s: 1 },
  { pos: [-10.2, -1.2], kind: 'blossom', s: 1.2 },
  { pos: [-10, 9.8], kind: 'round', s: 0.9 },
  { pos: [-2.6, 4.4], kind: 'blossom', s: 0.9 },
  { pos: [10.2, 9.9], kind: 'pine', s: 1 },
  { pos: [2.6, -3.4], kind: 'round', s: 0.8 },
  { pos: [-9.6, -5.6], kind: 'pine', s: 0.8 },
  { pos: [9.8, 1.6], kind: 'blossom', s: 0.85 },
]

export const OBSTACLES = [
  [-6, -5.5, 2.5],
  [5.5, -6, 2.6],
  [-6.5, 5, 2.1],
  [-4.2, 7.4, 0.35], // mailbox
  [PLAZA.pos[0], PLAZA.pos[2], 1.25], // fountain
  [POND.pos[0], POND.pos[2], POND.radius],
  [1.5, 9.6, 0.5], // sign
  ...TREES.map((t) => [t.pos[0], t.pos[1], 0.45 * t.s]),
]

// golden seeds to collect
export const SEEDS = [
  { id: 's1', pos: [-9.2, -8.2] },
  { id: 's2', pos: [-1.5, -7] },
  { id: 's3', pos: [8.6, -3.8] },
  { id: 's4', pos: [9.4, 7.2] },
  { id: 's5', pos: [3.4, 3.2] },
  { id: 's6', pos: [-9.4, 2.4] },
  { id: 's7', pos: [-2.4, 10] },
  { id: 's8', pos: [-3.6, -2.6] },
]

// stepping-stone routes from the plaza to every door
export const ROUTES = [
  [[0, -1.8], [-2.5, -2.6], [-6, -3.2]],
  [[0, -1.8], [2.8, -2.8], [5.5, -3.6]],
  [[-1.6, 1], [-4, 4.6], [-6.5, 7.1]],
  [[0.4, 2.2], [1, 5.6], [1.5, 8.2]],
  [[1.8, 1], [3.2, 2.4], [3.9, 4.2]],
]

// Isometric camera direction helpers (camera sits at +x +y +z)
export const SCREEN_UP = [-Math.SQRT1_2, 0, -Math.SQRT1_2]
export const SCREEN_RIGHT = [Math.SQRT1_2, 0, -Math.SQRT1_2]
