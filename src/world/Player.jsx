import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { OBSTACLES, HALF, STATIONS, STATION_RADIUS, SCREEN_UP, SCREEN_RIGHT } from './layout.js'
import { mat, GEO } from './kit.jsx'
import { gardenStore } from '../lib/store.js'

const SPEED = 4.2
const BODY_R = 0.32

// keep a point outside every obstacle and inside the island
export function resolve(v) {
  for (const [ox, oz, r] of OBSTACLES) {
    const dx = v.x - ox
    const dz = v.z - oz
    const d = Math.hypot(dx, dz)
    const min = r + BODY_R
    if (d < min) {
      const k = d > 1e-4 ? min / d : 1
      v.x = ox + (d > 1e-4 ? dx : min) * k
      v.z = oz + (d > 1e-4 ? dz : 0) * k
    }
  }
  v.x = Math.max(-HALF, Math.min(HALF, v.x))
  v.z = Math.max(-HALF, Math.min(HALF, v.z))
  return v
}

// If an obstacle sits between us and the target, aim for a point beside it instead.
// Re-evaluated every frame, so the gardener curves smoothly around things.
const _wp = new THREE.Vector3()
function steer(pos, target) {
  const dx = target.x - pos.x
  const dz = target.z - pos.z
  const len2 = dx * dx + dz * dz
  if (len2 < 1e-6) return target
  let best = null
  let bestT = Infinity
  for (const ob of OBSTACLES) {
    const [ox, oz, r] = ob
    const t = ((ox - pos.x) * dx + (oz - pos.z) * dz) / len2
    if (t <= 0 || t >= 1) continue
    const cx = pos.x + dx * t - ox
    const cz = pos.z + dz * t - oz
    if (Math.hypot(cx, cz) < r + BODY_R + 0.08 && t < bestT) {
      bestT = t
      best = ob
    }
  }
  if (!best) return target
  const [ox, oz, r] = best
  const len = Math.sqrt(len2)
  const nx = -dz / len
  const nz = dx / len
  const side = (pos.x - ox) * nx + (pos.z - oz) * nz >= 0 ? 1 : -1
  const R = r + BODY_R + 0.45
  return _wp.set(ox + nx * side * R, 0, oz + nz * side * R)
}

const KEYMAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }

export default function Player({ playerRef, targetRef, pendingRef, onArrive }) {
  const group = useRef()
  const legs = [useRef(), useRef()]
  const arms = [useRef(), useRef()]
  const body = useRef()
  const keys = useRef({})
  const anim = useRef({ phase: 0, heading: 0, stuck: 0, lastDist: Infinity })

  useEffect(() => {
    const typing = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
    const down = (e) => {
      if (typing(e)) return
      const k = KEYMAP[e.code]
      if (k) {
        keys.current[k] = true
        targetRef.current = null
        pendingRef.current = null
        e.preventDefault()
      }
      if (e.code === 'Enter') {
        const near = gardenStore.get().near
        const s = STATIONS.find((st) => st.id === near)
        if (s) onArrive(s)
      }
    }
    const up = (e) => {
      const k = KEYMAP[e.code]
      if (k) keys.current[k] = false
    }
    const blur = () => (keys.current = {})
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [targetRef, pendingRef, onArrive])

  const dir = useRef(new THREE.Vector3())

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const pos = playerRef.current
    const k = keys.current
    const a = anim.current
    const d = dir.current.set(0, 0, 0)
    let moving = false

    const ky = (k.u ? 1 : 0) - (k.d ? 1 : 0)
    const kx = (k.r ? 1 : 0) - (k.l ? 1 : 0)
    if (kx || ky) {
      d.set(SCREEN_UP[0] * ky + SCREEN_RIGHT[0] * kx, 0, SCREEN_UP[2] * ky + SCREEN_RIGHT[2] * kx).normalize()
      pos.addScaledVector(d, SPEED * dt)
      moving = true
    } else if (targetRef.current) {
      d.subVectors(targetRef.current, pos).setY(0)
      const dist = d.length()
      if (dist < 0.06) {
        targetRef.current = null
        if (pendingRef.current) {
          const s = pendingRef.current
          pendingRef.current = null
          onArrive(s)
        }
      } else {
        const aim = steer(pos, targetRef.current)
        if (aim !== targetRef.current) d.subVectors(aim, pos).setY(0)
        d.normalize()
        pos.addScaledVector(d, Math.min(dist, SPEED * dt))
        moving = true
        // give up if something blocks the way
        if (dist > a.lastDist - 0.002) a.stuck += dt
        else a.stuck = 0
        a.lastDist = dist
        if (a.stuck > 1.2) {
          targetRef.current = null
          a.stuck = 0
        }
      }
    }
    if (!targetRef.current) a.lastDist = Infinity
    resolve(pos)

    // face the walking direction (shortest turn)
    if (moving) {
      const want = Math.atan2(d.x, d.z)
      let diff = want - a.heading
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      a.heading += diff * Math.min(1, dt * 12)
      a.phase += dt * 11
    } else {
      a.phase += (Math.round(a.phase / Math.PI) * Math.PI - a.phase) * Math.min(1, dt * 10)
    }
    const swing = Math.sin(a.phase) * (moving ? 0.7 : 0)
    group.current.position.set(pos.x, 0, pos.z)
    group.current.rotation.y = a.heading
    legs[0].current.rotation.x = swing
    legs[1].current.rotation.x = -swing
    arms[0].current.rotation.x = -swing * 0.8
    arms[1].current.rotation.x = swing * 0.8
    body.current.position.y = moving ? Math.abs(Math.sin(a.phase)) * 0.05 : 0

    // which door are we standing at?
    let near = null
    for (const s of STATIONS) {
      if (Math.hypot(pos.x - s.door[0], pos.z - s.door[2]) < STATION_RADIUS) near = s.id
    }
    if (near !== gardenStore.get().near) gardenStore.set({ near })
  })

  return (
    <group ref={group}>
      <group ref={body}>
        {/* legs (pivot at hip) */}
        {[-0.11, 0.11].map((x, i) => (
          <group key={x} ref={legs[i]} position={[x, 0.45, 0]}>
            <mesh geometry={GEO.cyl} scale={[0.08, 0.42, 0.08]} position={[0, -0.21, 0]} material={mat('#5d6b8a')} castShadow />
            <mesh geometry={GEO.box} scale={[0.14, 0.08, 0.2]} position={[0, -0.42, 0.03]} material={mat('#2e3b32')} castShadow />
          </group>
        ))}
        {/* body: shirt + dungarees */}
        <mesh geometry={GEO.cyl} scale={[0.24, 0.42, 0.2]} position={[0, 0.7, 0]} material={mat('#fff6e8')} castShadow />
        <mesh geometry={GEO.cyl} scale={[0.25, 0.26, 0.21]} position={[0, 0.58, 0]} material={mat('#8fbf8c')} castShadow />
        <mesh geometry={GEO.box} scale={[0.22, 0.16, 0.06]} position={[0, 0.76, 0.18]} material={mat('#8fbf8c')} />
        {/* arms (pivot at shoulder) */}
        {[-0.31, 0.31].map((x, i) => (
          <group key={x} ref={arms[i]} position={[x, 0.86, 0]}>
            <mesh geometry={GEO.cyl} scale={[0.065, 0.36, 0.065]} position={[0, -0.18, 0]} material={mat('#fff6e8')} castShadow />
            <mesh geometry={GEO.sphere} scale={0.07} position={[0, -0.38, 0]} material={mat('#f3cdb2')} />
          </group>
        ))}
        {/* head */}
        <mesh geometry={GEO.sphere} scale={0.23} position={[0, 1.15, 0]} material={mat('#f3cdb2', { flatShading: false })} castShadow />
        <mesh geometry={GEO.sphere} scale={[0.24, 0.17, 0.24]} position={[0, 1.22, -0.03]} material={mat('#4a3a33')} />
        {[-0.08, 0.08].map((x) => (
          <mesh key={x} geometry={GEO.sphere} scale={0.025} position={[x, 1.15, 0.21]} material={mat('#2e3b32')} />
        ))}
        {[-0.13, 0.13].map((x) => (
          <mesh key={x} geometry={GEO.sphere} scale={[0.04, 0.025, 0.02]} position={[x, 1.09, 0.2]} material={mat('#f7b8cc')} />
        ))}
        {/* straw hat */}
        <mesh geometry={GEO.cyl16} scale={[0.42, 0.035, 0.42]} position={[0, 1.33, 0]} material={mat('#f3d58a')} castShadow />
        <mesh geometry={GEO.cyl16} scale={[0.21, 0.17, 0.21]} position={[0, 1.42, 0]} material={mat('#f3d58a')} castShadow />
        <mesh geometry={GEO.cyl16} scale={[0.215, 0.05, 0.215]} position={[0, 1.37, 0]} material={mat('#f2a7bd')} />
        <mesh geometry={GEO.ico} scale={0.06} position={[0.2, 1.4, 0.06]} material={mat('#ffeba8')} />
      </group>
    </group>
  )
}
