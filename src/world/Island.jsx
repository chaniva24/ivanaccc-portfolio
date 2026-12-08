import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { ROUTES, PLAZA, POND, HALF } from './layout.js'
import { mat, GEO, Box, Instances, seeded, isFree } from './kit.jsx'

const GRASS_TONES = ['#9fcb87', '#b2d796', '#8fbf7c', '#c2e0a6']

function SteppingStones() {
  const items = useMemo(() => {
    const rand = seeded(11)
    const out = []
    for (const r of ROUTES) {
      for (let i = 1; i < r.length; i++) {
        const [ax, az] = r[i - 1]
        const [bx, bz] = r[i]
        const len = Math.hypot(bx - ax, bz - az)
        const n = Math.max(1, Math.round(len / 0.82))
        for (let k = 0; k < n; k++) {
          const t = k / n
          const s = 0.3 + rand() * 0.12
          out.push({
            p: [ax + (bx - ax) * t + (rand() - 0.5) * 0.18, 0.03, az + (bz - az) * t + (rand() - 0.5) * 0.18],
            s: [s * (1 + rand() * 0.25), 0.07, s],
            r: [0, rand() * Math.PI, 0],
            c: ['#f4eddd', '#ebe2cf', '#f8f2e4'][Math.floor(rand() * 3)],
          })
        }
      }
    }
    return out
  }, [])
  return <Instances items={items} geometry={GEO.cyl} material={mat('#ffffff')} castShadow={false} />
}

function GrassTufts() {
  const items = useMemo(() => {
    const rand = seeded(5)
    const out = []
    while (out.length < 320) {
      const x = (rand() * 2 - 1) * HALF
      const z = (rand() * 2 - 1) * HALF
      if (!isFree(x, z, 0)) continue
      const h = 0.18 + rand() * 0.25
      out.push({ p: [x, h / 2, z], s: [0.05 + rand() * 0.04, h, 0.05 + rand() * 0.04], r: [(rand() - 0.5) * 0.3, rand() * 3, (rand() - 0.5) * 0.3], c: GRASS_TONES[Math.floor(rand() * 4)] })
    }
    return out
  }, [])
  return <Instances items={items} geometry={GEO.cone} material={mat('#ffffff')} castShadow={false} />
}

function Fence() {
  const posts = useMemo(() => {
    const out = []
    for (let x = -HALF; x <= HALF + 0.01; x += 1.12) out.push({ p: [x, 0.35, -HALF - 0.2], s: [0.09, 0.7, 0.09] })
    for (let z = -HALF + 1.12; z <= HALF - 2; z += 1.12) out.push({ p: [-HALF - 0.2, 0.35, z], s: [0.09, 0.7, 0.09] })
    return out
  }, [])
  return (
    <group>
      <Instances items={posts} geometry={GEO.box} material={mat('#fffaf0')} />
      <Box size={[HALF * 2, 0.07, 0.06]} color="#fffaf0" position={[0, 0.5, -HALF - 0.2]} />
      <Box size={[HALF * 2, 0.07, 0.06]} color="#fffaf0" position={[0, 0.25, -HALF - 0.2]} />
      <Box size={[0.06, 0.07, HALF * 2 - 2]} color="#fffaf0" position={[-HALF - 0.2, 0.5, -1]} />
      <Box size={[0.06, 0.07, HALF * 2 - 2]} color="#fffaf0" position={[-HALF - 0.2, 0.25, -1]} />
    </group>
  )
}

function Fountain() {
  const water = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const k = 1 + Math.sin(t * 3) * 0.12
    water.current.position.y = 1.24 + Math.sin(t * 3) * 0.03
    water.current.scale.set(0.16 * k, 0.1 * k, 0.16 * k)
  })
  return (
    <group position={PLAZA.pos}>
      <mesh geometry={GEO.cyl16} scale={[PLAZA.radius, 0.06, PLAZA.radius]} position={[0, 0.03, 0]} material={mat('#efe6d2')} receiveShadow />
      <mesh geometry={GEO.cyl16} scale={[1.15, 0.45, 1.15]} position={[0, 0.25, 0]} material={mat('#e2d5bc')} castShadow receiveShadow />
      <mesh geometry={GEO.cyl16} scale={[0.98, 0.05, 0.98]} position={[0, 0.46, 0]} material={mat('#9fd6d0', { roughness: 0.2 })} />
      <mesh geometry={GEO.cyl} scale={[0.14, 0.7, 0.14]} position={[0, 0.8, 0]} material={mat('#e2d5bc')} castShadow />
      <mesh geometry={GEO.cyl16} scale={[0.45, 0.12, 0.45]} position={[0, 1.15, 0]} material={mat('#e2d5bc')} castShadow />
      <mesh geometry={GEO.cyl16} scale={[0.38, 0.03, 0.38]} position={[0, 1.22, 0]} material={mat('#9fd6d0', { roughness: 0.2 })} />
      <mesh ref={water} geometry={GEO.sphere} scale={[0.16, 0.1, 0.16]} position={[0, 1.24, 0]} material={mat('#bfe7e2', { roughness: 0.2 })} />
    </group>
  )
}

function Pond() {
  const rim = useMemo(() => {
    const rand = seeded(3)
    return Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2
      const s = 0.22 + rand() * 0.14
      return { p: [Math.cos(a) * (POND.radius + 0.1), 0.06, Math.sin(a) * (POND.radius + 0.1)], s: [s, s * 0.6, s * 1.2], r: [0, rand() * 3, 0], c: ['#e6dcc8', '#d9ceb8', '#efe7d6'][i % 3] }
    })
  }, [])
  const pads = useRef()
  useFrame(({ clock }) => {
    pads.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.15
  })
  return (
    <group position={POND.pos}>
      <mesh geometry={GEO.cyl16} scale={[POND.radius, 0.04, POND.radius]} position={[0, 0.0, 0]} material={mat('#93cdc7', { roughness: 0.15 })} receiveShadow />
      <Instances items={rim} geometry={GEO.ico} material={mat('#ffffff')} />
      <group ref={pads}>
        {[[-0.8, 0.5], [0.6, -0.7], [0.9, 0.8], [-0.3, -1.2]].map(([x, z], i) => (
          <group key={i} position={[x, 0.04, z]}>
            <mesh geometry={GEO.cyl} scale={[0.3, 0.02, 0.3]} material={mat('#8fbf7c')} />
            {i % 2 === 0 && <mesh geometry={GEO.ico} scale={0.1} position={[0.05, 0.08, 0]} material={mat('#f7b8cc')} />}
          </group>
        ))}
      </group>
    </group>
  )
}

function Lamps() {
  return [[-1.8, -2.9], [2, -2.6], [-2.5, 2.4], [2.8, 4.8]].map(([x, z], i) => (
    <group key={i} position={[x, 0, z]}>
      <Box size={[0.08, 1.5, 0.08]} color="#3e4b42" position={[0, 0.75, 0]} />
      <mesh geometry={GEO.sphere} scale={0.16} position={[0, 1.6, 0]} material={mat('#fff1b8', { emissive: '#ffe08a', emissiveIntensity: 0.6 })} />
      <mesh geometry={GEO.cone} scale={[0.2, 0.14, 0.2]} position={[0, 1.8, 0]} material={mat('#3e4b42')} castShadow />
    </group>
  ))
}

function Ripples() {
  const a = useRef()
  const b = useRef()
  useFrame(({ clock }) => {
    ;[a, b].forEach((r, i) => {
      const t = (clock.elapsedTime * 0.25 + i * 0.5) % 1
      r.current.scale.setScalar(1 + t * 0.12)
      r.current.material.opacity = 0.5 * (1 - t)
    })
  })
  const ringGeo = useMemo(() => new THREE.RingGeometry(12.6, 12.9, 4, 1), [])
  return [a, b].map((r, i) => (
    <mesh key={i} ref={r} geometry={ringGeo} rotation={[-Math.PI / 2, 0, Math.PI / 4]} position={[0, -1.35, 0]}>
      <meshBasicMaterial color="#ffffff" transparent opacity={0.4} />
    </mesh>
  ))
}

export default function Island() {
  return (
    <group>
      {/* shallow water around the island */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.4, 0]}>
        <circleGeometry args={[22, 48]} />
        <meshBasicMaterial color="#b4e0d8" />
      </mesh>
      <Ripples />
      {/* stone base + grass top */}
      <RoundedBox args={[24.4, 2.4, 24.4]} radius={0.45} smoothness={3} position={[0, -1.25, 0]} material={mat('#eadfc8')} receiveShadow castShadow />
      <Box size={[24.9, 0.4, 24.9]} color="#d8c9ab" position={[0, -2.15, 0]} />
      <RoundedBox args={[23.3, 0.2, 23.3]} radius={0.08} smoothness={2} position={[0, -0.1, 0]} material={mat('#b4d998')} receiveShadow />
      <SteppingStones />
      <GrassTufts />
      <Fence />
      <Fountain />
      <Pond />
      <Lamps />
    </group>
  )
}
