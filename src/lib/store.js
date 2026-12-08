import { useSyncExternalStore } from 'react'
import { SEEDS } from '../world/layout.js'

// Tiny shared store between the 3D world and the HTML overlay.
const KEY = 'garden-seeds-v1'
const load = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || '[]'))
  } catch {
    return new Set()
  }
}

let state = {
  seeds: load(), // collected seed ids
  near: null, // station id the gardener is standing at
  toast: null,
}
const subs = new Set()
const emit = () => subs.forEach((fn) => fn())

export const gardenStore = {
  get: () => state,
  subscribe: (fn) => {
    subs.add(fn)
    return () => subs.delete(fn)
  },
  set(patch) {
    state = { ...state, ...patch }
    emit()
  },
  collect(id) {
    if (state.seeds.has(id)) return
    const seeds = new Set(state.seeds).add(id)
    localStorage.setItem(KEY, JSON.stringify([...seeds]))
    const done = seeds.size === SEEDS.length
    state = {
      ...state,
      seeds,
      toast: done
        ? 'You found every seed — the garden is in full bloom! 🌸'
        : `Golden seed found! ${seeds.size}/${SEEDS.length} 🌱`,
    }
    emit()
  },
  resetSeeds() {
    localStorage.removeItem(KEY)
    state = { ...state, seeds: new Set() }
    emit()
  },
}

export function useGarden(selector) {
  return useSyncExternalStore(gardenStore.subscribe, () => selector(state))
}
