import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { OBSTACLES, ROUTES, HALF, PLAZA, POND } from './layout.js'

// ---------- shared materials & geometries ----------
const matCache = new Map()
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts)
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...opts }))
  }
  return matCache.get(key)
}
export const glass = new THREE.MeshStandardMaterial({
  color: '#dff5ef',
  transparent: true,
  opacity: 0.38,
  roughness: 0.15,
  depthWrite: false,
})

export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 8),
  cyl16: new THREE.CylinderGeometry(1, 1, 1, 16),
  cone: new THREE.ConeGeometry(1, 1, 6),
  ico: new THREE.IcosahedronGeometry(1, 0),
  ico1: new THREE.IcosahedronGeometry(1, 1),
  sphere: new THREE.SphereGeometry(1, 12, 10),
}

// a box mesh with shadows, sized via `size`
export function Box({ size = [1, 1, 1], color, material, ...props }) {
  return <mesh geometry={GEO.box} scale={size} material={material || mat(color)} castShadow receiveShadow {...props} />
}

// gable roof: wall-coloured triangle + two roof slabs with overhang
export function GableRoof({ w, d, h, y, wall, roof, overhang = 0.35, thick = 0.14 }) {
  const gable = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-w / 2, 0)
    s.lineTo(w / 2, 0)
    s.lineTo(0, h)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false })
    g.translate(0, 0, -d / 2)
    return g
  }, [w, d, h])
  const angle = Math.atan2(h, w / 2)
  const len = Math.hypot(w / 2, h) + overhang
  const nx = Math.sin(angle) * (thick / 2)
  const ny = Math.cos(angle) * (thick / 2)
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={gable} material={mat(wall)} castShadow receiveShadow />
      <Box size={[len, thick, d + overhang * 1.6]} color={roof} position={[-w / 4 - nx - 0.08, h / 2 + ny - 0.05, 0]} rotation={[0, 0, angle]} />
      <Box size={[len, thick, d + overhang * 1.6]} color={roof} position={[w / 4 + nx + 0.08, h / 2 + ny - 0.05, 0]} rotation={[0, 0, -angle]} />
      <Box size={[0.22, 0.22, d + overhang * 1.7]} color={roof} position={[0, h + 0.04, 0]} rotation={[0, 0, Math.PI / 4]} />
    </group>
  )
}

// many copies of one geometry in one draw call
export function Instances({ items, geometry, material, castShadow = true, receiveShadow = true }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    items.forEach((it, i) => {
      o.position.set(...it.p)
      o.rotation.set(...(it.r || [0, 0, 0]))
      o.scale.set(...(it.s || [1, 1, 1]))
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
      if (it.c) ref.current.setColorAt(i, c.set(it.c))
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [items])
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow={castShadow} receiveShadow={receiveShadow} />
}

// ---------- placement helpers ----------
export function seeded(seed = 1) {
  let s = seed >>> 0 || 1
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

function segDist(px, pz, [ax, az], [bx, bz]) {
  const dx = bx - ax
  const dz = bz - az
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz))
}
export function distToRoutes(x, z) {
  let best = Infinity
  for (const r of ROUTES) for (let i = 1; i < r.length; i++) best = Math.min(best, segDist(x, z, r[i - 1], r[i]))
  return best
}
// is (x, z) free for decorations?
export function isFree(x, z, margin = 0.3) {
  if (Math.abs(x) > HALF - 0.2 || Math.abs(z) > HALF - 0.2) return false
  if (Math.hypot(x - PLAZA.pos[0], z - PLAZA.pos[2]) < PLAZA.radius + margin) return false
  if (Math.hypot(x - POND.pos[0], z - POND.pos[2]) < POND.radius + 0.2 + margin) return false
  for (const [ox, oz, r] of OBSTACLES) if (Math.hypot(x - ox, z - oz) < r + margin) return false
  return distToRoutes(x, z) > 0.55 + margin
}
