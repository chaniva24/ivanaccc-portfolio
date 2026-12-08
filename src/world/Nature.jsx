import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TREES, HALF, STATIONS, POND } from './layout.js'
import { mat, GEO, Instances, seeded, isFree } from './kit.jsx'

const PETAL_COLORS = ['#f7b8cc', '#d3c4f2', '#ffd2be', '#c7e2f4', '#ffe48a', '#ffffff']

// ---------- trees ----------
function Tree({ pos: [x, z], kind, s, phase }) {
  const top = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase
    top.current.rotation.z = Math.sin(t * 0.9) * 0.035
    top.current.rotation.x = Math.cos(t * 0.7) * 0.025
  })
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh geometry={GEO.cyl} scale={[0.14, 1.2, 0.14]} position={[0, 0.6, 0]} material={mat('#a77b5c')} castShadow />
      <group ref={top} position={[0, 1.1, 0]}>
        {kind === 'pine' && (
          <>
            <mesh geometry={GEO.cone} scale={[0.95, 1.3, 0.95]} position={[0, 0.5, 0]} material={mat('#7fb07a')} castShadow />
            <mesh geometry={GEO.cone} scale={[0.7, 1.1, 0.7]} position={[0, 1.2, 0]} material={mat('#8fc08a')} castShadow />
          </>
        )}
        {kind === 'round' && (
          <>
            <mesh geometry={GEO.ico} scale={0.95} position={[0, 0.7, 0]} material={mat('#9ccc8a')} castShadow />
            <mesh geometry={GEO.ico} scale={0.6} position={[0.45, 0.45, 0.3]} material={mat('#b2d99a')} castShadow />
          </>
        )}
        {kind === 'blossom' && (
          <>
            <mesh geometry={GEO.ico} scale={0.9} position={[0, 0.75, 0]} material={mat('#f6bfd0')} castShadow />
            <mesh geometry={GEO.ico} scale={0.55} position={[-0.5, 0.5, 0.25]} material={mat('#f9d3df')} castShadow />
            <mesh geometry={GEO.ico} scale={0.5} position={[0.45, 0.95, -0.2]} material={mat('#f3aec4')} castShadow />
          </>
        )}
      </group>
    </group>
  )
}

export function Trees() {
  return TREES.map((t, i) => <Tree key={i} {...t} phase={i * 1.7} />)
}

// ---------- flower beds (instanced) ----------
export function Flowers() {
  const { stems, heads, bushes } = useMemo(() => {
    const rand = seeded(42)
    const beds = [
      ...STATIONS.slice(0, 3).flatMap((s) => [
        [s.pos[0] - 2.6, s.pos[2] + 2.0, 0.9, 10],
        [s.pos[0] + 2.6, s.pos[2] + 2.0, 0.9, 10],
      ]),
      [POND.pos[0] - 2.6, POND.pos[2] - 1.8, 0.8, 9],
      [POND.pos[0] + 1.2, POND.pos[2] + 3.0, 0.9, 9],
      [-0.4, 9.5, 0.7, 8],
      [3.6, 9.4, 0.7, 8],
      [-9.6, 6.2, 1, 10],
      [9.2, -6.6, 0.9, 9],
      [-3.4, -9.2, 1, 10],
      [4.4, 1.2, 0.6, 6],
    ]
    const stems = []
    const heads = []
    const bushes = []
    for (const [cx, cz, r, n] of beds) {
      let placed = 0
      let tries = 0
      while (placed < n && tries++ < 80) {
        const a = rand() * Math.PI * 2
        const d = Math.sqrt(rand()) * r
        const x = cx + Math.cos(a) * d
        const z = cz + Math.sin(a) * d
        if (!isFree(x, z, 0.05)) continue
        const h = 0.25 + rand() * 0.3
        stems.push({ p: [x, h / 2, z], s: [0.025, h, 0.025] })
        heads.push({ p: [x, h + 0.04, z], s: [0.1, 0.08, 0.1], r: [0, rand() * 3, 0], c: PETAL_COLORS[Math.floor(rand() * PETAL_COLORS.length)] })
        placed++
      }
      if (isFree(cx, cz, 0.2)) bushes.push({ p: [cx + 0.3, 0.22, cz - 0.2], s: [0.45, 0.35, 0.4], r: [0, rand() * 3, 0], c: ['#9fcb87', '#8fbf7c'][placed % 2] })
    }
    return { stems, heads, bushes }
  }, [])
  return (
    <group>
      <Instances items={stems} geometry={GEO.cyl} material={mat('#6f9f6e')} castShadow={false} />
      <Instances items={heads} geometry={GEO.ico} material={mat('#ffffff')} />
      <Instances items={bushes} geometry={GEO.ico1} material={mat('#ffffff')} />
    </group>
  )
}

// ---------- rocks ----------
export function Rocks() {
  const items = useMemo(() => {
    const rand = seeded(9)
    const out = []
    while (out.length < 14) {
      const x = (rand() * 2 - 1) * HALF
      const z = (rand() * 2 - 1) * HALF
      if (!isFree(x, z, 0.3)) continue
      const s = 0.15 + rand() * 0.2
      out.push({ p: [x, s * 0.3, z], s: [s * 1.3, s * 0.8, s], r: [0, rand() * 3, 0], c: ['#d9cfbd', '#e8e0d0', '#cfc4b0'][out.length % 3] })
    }
    return out
  }, [])
  return <Instances items={items} geometry={GEO.ico} material={mat('#ffffff')} />
}

// ---------- drifting blossom petals ----------
export function Petals({ count = 50 }) {
  const ref = useRef()
  const data = useMemo(() => {
    const rand = seeded(77)
    return Array.from({ length: count }, () => ({
      x: (rand() * 2 - 1) * 13,
      y: rand() * 7,
      z: (rand() * 2 - 1) * 13,
      sp: 0.25 + rand() * 0.35,
      ph: rand() * 10,
    }))
  }, [count])
  const o = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    data.forEach((p, i) => {
      p.y -= p.sp * dt
      p.x += (0.35 + Math.sin(t + p.ph) * 0.3) * dt
      p.z += Math.cos(t * 0.7 + p.ph) * 0.2 * dt
      if (p.y < 0 || p.x > 13) {
        p.y = 6 + Math.random() * 2
        p.x = -13 + Math.random() * 10
        p.z = (Math.random() * 2 - 1) * 13
      }
      o.position.set(p.x, p.y, p.z)
      o.rotation.set(t * 1.5 + p.ph, t + p.ph, 0)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <planeGeometry args={[0.1, 0.07]} />
      <meshBasicMaterial color="#f7b8cc" side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

// ---------- butterflies ----------
const wingGeo = (() => {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(0.05, 0.25, 0.32, 0.28, 0.3, 0.08)
  s.bezierCurveTo(0.3, -0.02, 0.26, -0.18, 0.08, -0.16)
  s.lineTo(0, 0)
  return new THREE.ShapeGeometry(s)
})()

function Butterfly({ playerRef, follow, home, color, phase }) {
  const g = useRef()
  const l = useRef()
  const r = useRef()
  const vel = useMemo(() => new THREE.Vector3(), [])
  const tgt = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime + phase
    if (follow && playerRef.current) {
      const p = playerRef.current
      tgt.set(p.x + Math.cos(t * 0.8) * 1.1, 1.5 + Math.sin(t * 1.7) * 0.35, p.z + Math.sin(t * 0.8) * 1.1)
    } else {
      tgt.set(home[0] + Math.sin(t * 0.5) * 1.6, 0.9 + Math.sin(t * 1.3) * 0.3, home[1] + Math.cos(t * 0.37) * 1.6)
    }
    vel.lerp(tgt.sub(g.current.position).multiplyScalar(1.6), Math.min(1, dt * 3))
    g.current.position.addScaledVector(vel, dt)
    if (vel.lengthSq() > 0.001) g.current.rotation.y = Math.atan2(vel.x, vel.z)
    const flap = Math.sin(t * 22) * 1.1
    l.current.rotation.z = flap
    r.current.rotation.z = -flap
  })
  const m = mat(color, { side: THREE.DoubleSide, flatShading: false })
  return (
    <group ref={g} position={[home[0], 1, home[1]]} scale={0.9}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <group ref={l}>
          <mesh geometry={wingGeo} material={m} />
        </group>
        <group ref={r} scale={[-1, 1, 1]}>
          <mesh geometry={wingGeo} material={m} />
        </group>
      </group>
      <mesh geometry={GEO.cyl} scale={[0.025, 0.025, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={mat('#2e3b32')} />
    </group>
  )
}

export function Butterflies({ playerRef }) {
  return (
    <>
      <Butterfly playerRef={playerRef} follow color="#d3c4f2" home={[0, 2]} phase={0} />
      <Butterfly playerRef={playerRef} follow color="#ffd2be" home={[1, 2]} phase={2.1} />
      <Butterfly playerRef={playerRef} home={[-6, 2]} color="#f7cadb" phase={4} />
      <Butterfly playerRef={playerRef} home={[6, 2]} color="#c7e2f4" phase={1} />
      <Butterfly playerRef={playerRef} home={[-2, -8]} color="#ffe48a" phase={3} />
    </>
  )
}

// ---------- clouds drifting over the water ----------
export function Clouds() {
  const ref = useRef()
  useFrame((_, dt) => {
    ref.current.children.forEach((c, i) => {
      c.position.x += dt * (0.25 + i * 0.05)
      if (c.position.x > 14 - c.position.z * 0.2) c.position.x = -30
    })
  })
  return (
    <group ref={ref}>
      {[[-22, 9, -12], [-6, 10, -24], [-26, 8, 4], [6, 9, -26]].map((p, i) => (
        <group key={i} position={p}>
          {[[0, 0, 0, 1.1], [1.1, -0.2, 0.2, 0.8], [-1, -0.25, 0, 0.75], [0.3, 0.4, -0.3, 0.7]].map(([x, y, z, s], k) => (
            <mesh key={k} geometry={GEO.ico1} scale={s} position={[x, y, z]} material={mat('#ffffff', { roughness: 1 })} />
          ))}
        </group>
      ))}
    </group>
  )
}
