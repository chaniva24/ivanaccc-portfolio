import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SEEDS } from './layout.js'
import { mat, GEO } from './kit.jsx'
import { gardenStore, useGarden } from '../lib/store.js'

const PETALS = ['#f7b8cc', '#d3c4f2', '#ffd2be', '#c7e2f4']

function Seed({ id, pos: [x, z], playerRef }) {
  const g = useRef()
  const ring = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + x
    g.current.position.y = 0.55 + Math.sin(t * 2.4) * 0.1
    g.current.rotation.y = t * 1.6
    ring.current.scale.setScalar(1 + Math.sin(t * 3) * 0.12)
    const p = playerRef.current
    if (Math.hypot(p.x - x, p.z - z) < 0.75) gardenStore.collect(id)
  })
  return (
    <group position={[x, 0, z]}>
      <group ref={g}>
        <mesh geometry={GEO.sphere} scale={[0.14, 0.2, 0.14]} material={mat('#ffd35c', { emissive: '#ffbf3c', emissiveIntensity: 0.55, flatShading: false })} castShadow />
        <mesh geometry={GEO.cone} scale={[0.07, 0.16, 0.03]} position={[0.04, 0.24, 0]} rotation={[0, 0, -0.5]} material={mat('#8fbf7c')} />
      </group>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.28, 0.36, 24]} />
        <meshBasicMaterial color="#ffe48a" transparent opacity={0.8} />
      </mesh>
    </group>
  )
}

// a seed you've found grows into a big flower
function Planted({ pos: [x, z], i }) {
  const g = useRef()
  const born = useRef(null)
  useFrame(({ clock }) => {
    if (born.current === null) born.current = clock.elapsedTime
    const age = clock.elapsedTime - born.current
    const s = Math.min(1, age * 1.5)
    const ease = 1 - Math.pow(1 - s, 3)
    g.current.scale.setScalar(0.01 + ease)
    g.current.rotation.z = Math.sin(clock.elapsedTime * 1.2 + i) * 0.06
  })
  const color = PETALS[i % PETALS.length]
  return (
    <group position={[x, 0, z]}>
      <group ref={g}>
        <mesh geometry={GEO.cyl} scale={[0.04, 0.8, 0.04]} position={[0, 0.4, 0]} material={mat('#6f9f6e')} castShadow />
        <mesh geometry={GEO.sphere} scale={[0.2, 0.04, 0.09]} position={[0.14, 0.35, 0]} rotation={[0, 0, 0.5]} material={mat('#8fbf7c')} />
        <group position={[0, 0.85, 0]} rotation={[0.5, 0, 0]}>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <mesh key={k} geometry={GEO.sphere} scale={[0.13, 0.04, 0.08]} position={[Math.cos((k / 6) * Math.PI * 2) * 0.13, 0, Math.sin((k / 6) * Math.PI * 2) * 0.13]} rotation={[0, -(k / 6) * Math.PI * 2, 0]} material={mat(color)} castShadow />
          ))}
          <mesh geometry={GEO.sphere} scale={0.08} position={[0, 0.03, 0]} material={mat('#ffd35c')} />
        </group>
      </group>
    </group>
  )
}

export default function Seeds({ playerRef }) {
  const found = useGarden((s) => s.seeds)
  return SEEDS.map((s, i) =>
    found.has(s.id) ? <Planted key={s.id} pos={s.pos} i={i} /> : <Seed key={s.id} {...s} playerRef={playerRef} />,
  )
}
