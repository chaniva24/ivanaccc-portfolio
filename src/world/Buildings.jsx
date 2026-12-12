import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, Text } from '@react-three/drei'
import * as THREE from 'three'
import fontUrl from '@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff?url'
import { STATIONS } from './layout.js'
import { mat, glass, GEO, Box, GableRoof } from './kit.jsx'
import { useGarden } from '../lib/store.js'
import { profile } from '../data/profile.js'

const INK = '#2e3b32'

// UI that sits above the garden: a label touching any of these is hidden whole, never half-covered
const BLOCKERS = '.hud-badge, .hud-nav, .hud-corner, .help-card, .panel, .welcome, .welcome-pill, .toast'
const PAD = 6

function overlapsUi(el) {
  const r = el.getBoundingClientRect()
  for (const b of document.querySelectorAll(BLOCKERS)) {
    const o = b.getBoundingClientRect()
    if (r.left < o.right + PAD && r.right > o.left - PAD && r.top < o.bottom + PAD && r.bottom > o.top - PAD) return true
  }
  return false
}

// ---------- clickable station + floating label ----------
function Station({ station, onStation, children }) {
  const near = useGarden((s) => s.near === station.id)
  const [hover, setHover] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const label = useRef(null)
  const tick = useRef(0)
  useFrame(() => {
    if (!label.current || ++tick.current % 6) return
    const b = overlapsUi(label.current)
    setBlocked((prev) => (prev === b ? prev : b))
  })
  return (
    <group position={station.pos}>
      <group
        onPointerDown={(e) => {
          e.stopPropagation()
          onStation(station)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHover(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHover(false)
          document.body.style.cursor = ''
        }}
      >
        {children}
      </group>
      <Html position={[0, station.labelY, 0]} center zIndexRange={[30, 0]}>
        <button
          ref={label}
          className={`world-label ${near ? 'is-near' : ''} ${hover ? 'is-hover' : ''} ${blocked ? 'is-blocked' : ''}`}
          aria-hidden={blocked || undefined}
          tabIndex={blocked ? -1 : undefined}
          onClick={() => onStation(station, true)}
        >
          <strong>{station.label}</strong>
          <span>{station.name}</span>
          {near && <em>Enter ↵</em>}
        </button>
      </Html>
    </group>
  )
}

function Sign({ text, w = 1.8, color = '#ffeba8', position }) {
  return (
    <group position={position}>
      <Box size={[w, 0.42, 0.08]} color={color} />
      <Text font={fontUrl} fontSize={0.2} color={INK} position={[0, -0.01, 0.05]} anchorX="center" anchorY="middle" letterSpacing={0.08}>
        {text}
      </Text>
    </group>
  )
}

// ---------- Greenhouse (About) ----------
function Greenhouse() {
  const roof = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-2.2, 0)
    s.lineTo(2.2, 0)
    s.lineTo(0, 1.3)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, { depth: 3.5, bevelEnabled: false })
    g.translate(0, 0, -1.75)
    return g
  }, [])
  const frame = '#fffaf0'
  return (
    <group>
      <Box size={[4.7, 0.3, 3.9]} color="#e2d6bf" position={[0, 0.15, 0]} />
      <mesh geometry={GEO.box} scale={[4.2, 1.9, 3.4]} position={[0, 1.25, 0]} material={glass} />
      <mesh geometry={roof} position={[0, 2.2, 0]} material={glass} />
      {/* white frames */}
      {[-2.1, -0.7, 0.7, 2.1].flatMap((x) => [-1.7, 1.7].map((z) => <Box key={`${x}${z}`} size={[0.09, 1.9, 0.09]} color={frame} position={[x, 1.25, z]} />))}
      {[-1.7, 1.7].map((z) => <Box key={z} size={[4.3, 0.1, 0.1]} color={frame} position={[0, 2.2, z]} />)}
      {[-2.1, 2.1].map((x) => <Box key={x} size={[0.1, 0.1, 3.5]} color={frame} position={[x, 2.2, 0]} />)}
      <Box size={[0.12, 0.12, 3.6]} color={frame} position={[0, 3.5, 0]} />
      {[-1, 1].map((k) => (
        <Box key={k} size={[2.55, 0.08, 0.08]} color={frame} position={[k * 1.1, 2.85, 1.72]} rotation={[0, 0, -k * Math.atan2(1.3, 2.2)]} />
      ))}
      {/* door */}
      <Box size={[1.1, 1.6, 0.06]} color="#d3c4f2" position={[0, 1.1, 1.74]} />
      <Box size={[0.8, 1.3, 0.07]} material={glass} position={[0, 1.05, 1.76]} />
      <Sign text="ABOUT ME" position={[0, 2.5, 1.85]} color="#f7cadb" w={1.6} />
      {/* plants inside */}
      <Box size={[3.4, 0.08, 0.8]} color="#c79f7f" position={[0, 0.85, -1]} />
      {[-1.3, -0.4, 0.5, 1.3].map((x, i) => (
        <group key={x} position={[x, 0.95, -1]}>
          <mesh geometry={GEO.cyl} scale={[0.17, 0.25, 0.17]} position={[0, 0.12, 0]} material={mat('#e9a587')} />
          <mesh geometry={GEO.ico} scale={0.28 + (i % 2) * 0.08} position={[0, 0.45, 0]} material={mat(i % 2 ? '#8fbf7c' : '#a9d18e')} />
          {i % 2 === 0 && <mesh geometry={GEO.ico} scale={0.09} position={[0.12, 0.7, 0.1]} material={mat('#f7b8cc')} />}
        </group>
      ))}
      <mesh geometry={GEO.cone} scale={[0.35, 1.3, 0.35]} position={[1.4, 0.95, 0.6]} material={mat('#7fb07a')} />
      <mesh geometry={GEO.ico} scale={0.45} position={[-1.3, 0.75, 0.5]} material={mat('#9ccc8a')} />
    </group>
  )
}

// ---------- Workshop (Projects) ----------
function Workshop() {
  const wall = '#f2d2ab'
  return (
    <group>
      <Box size={[4.4, 0.3, 3.6]} color="#d9a679" position={[0, 0.15, 0]} />
      <Box size={[4.2, 2.2, 3.4]} color={wall} position={[0, 1.4, 0]} />
      {[-1.6, -0.8, 0.8, 1.6].map((x) => <Box key={x} size={[0.08, 2.2, 0.05]} color="#e3bd93" position={[x, 1.4, 1.72]} />)}
      <GableRoof w={4.2} d={3.4} h={1.5} y={2.5} wall={wall} roof="#cf8468" />
      {/* barn door */}
      <Box size={[1.6, 1.75, 0.08]} color="#b97c63" position={[0, 1.18, 1.73]} />
      <Box size={[1.9, 0.09, 0.05]} color="#8f5a47" position={[0, 1.18, 1.79]} rotation={[0, 0, 0.83]} />
      <Box size={[1.6, 0.1, 0.06]} color="#8f5a47" position={[0, 2.05, 1.78]} />
      {/* round gable window */}
      <mesh geometry={GEO.cyl16} scale={[0.38, 0.06, 0.38]} rotation={[Math.PI / 2, 0, 0]} position={[0, 3.05, 1.72]} material={mat('#c7e2f4')} />
      {/* side window */}
      <Box size={[0.06, 0.85, 1.2]} color="#c7e2f4" position={[2.12, 1.6, 0]} />
      <Box size={[0.08, 0.08, 1.3]} color="#fffaf0" position={[2.14, 1.6, 0]} />
      {/* chimney */}
      <Box size={[0.45, 1.1, 0.45]} color="#c9a07e" position={[1.2, 3.6, -0.8]} />
      <Sign text="WORKSHOP" position={[0, 2.35, 1.82]} w={1.8} />
      {/* crates & toolbox */}
      <Box size={[0.6, 0.6, 0.6]} color="#deb387" position={[2.6, 0.3, 1.5]} />
      <Box size={[0.45, 0.45, 0.45]} color="#e8c39b" position={[2.65, 0.82, 1.5]} rotation={[0, 0.4, 0]} />
      <Box size={[0.55, 0.3, 0.35]} color="#d3c4f2" position={[-2.6, 0.15, 1.6]} />
    </group>
  )
}

// ---------- Post cottage (Contact) ----------
function Cottage() {
  const wall = '#fff3e0'
  return (
    <group>
      <Box size={[3.6, 0.25, 3.2]} color="#e2d6bf" position={[0, 0.12, 0]} />
      <Box size={[3.4, 2, 3]} color={wall} position={[0, 1.25, 0]} />
      <GableRoof w={3.4} d={3} h={1.3} y={2.25} wall={wall} roof="#e8a1b5" />
      <Box size={[0.85, 1.35, 0.08]} color="#8fbf8c" position={[0, 0.92, 1.52]} />
      <mesh geometry={GEO.sphere} scale={0.05} position={[0.25, 0.95, 1.58]} material={mat('#ffeba8')} />
      {[-1.15, 1.15].map((x) => (
        <group key={x} position={[x, 1.45, 1.52]}>
          <Box size={[0.75, 0.7, 0.06]} color="#c7e2f4" />
          <Box size={[0.85, 0.08, 0.08]} color="#fffaf0" position={[0, 0, 0.02]} />
          <Box size={[0.08, 0.8, 0.08]} color="#fffaf0" position={[0, 0, 0.02]} />
          <Box size={[0.85, 0.2, 0.25]} color="#c98f6f" position={[0, -0.48, 0.1]} />
          {[-0.25, 0, 0.25].map((fx, i) => (
            <mesh key={fx} geometry={GEO.ico} scale={0.1} position={[fx, -0.32, 0.12]} material={mat(['#f7b8cc', '#ffe48a', '#d3c4f2'][i])} />
          ))}
        </group>
      ))}
      <Box size={[0.4, 0.9, 0.4]} color="#e8c1b0" position={[-0.9, 3.2, -0.6]} />
      <Sign text="POST" position={[0, 2.85, 1.55]} w={0.9} color="#ffd2be" />
    </group>
  )
}

function Mailbox() {
  return (
    <group position={[-4.2, 0, 7.4]}>
      <Box size={[0.12, 1, 0.12]} color="#a77b5c" position={[0, 0.5, 0]} />
      <Box size={[0.5, 0.36, 0.7]} color="#f2a7bd" position={[0, 1.1, 0]} />
      <mesh geometry={GEO.cyl16} scale={[0.25, 0.7, 0.25]} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.28, 0]} material={mat('#f2a7bd')} castShadow />
      <Box size={[0.04, 0.4, 0.04]} color="#ffeba8" position={[0.28, 1.35, -0.1]} />
      <Box size={[0.05, 0.16, 0.22]} color="#ffeba8" position={[0.28, 1.5, -0.0]} />
      <Box size={[0.3, 0.02, 0.2]} color="#ffffff" position={[0, 1.2, 0.4]} rotation={[0.3, 0, 0]} />
    </group>
  )
}

// ---------- Welcome sign (Home) ----------
function WelcomeSign() {
  const first = profile.name
  return (
    <group>
      {[-1.4, 1.4].map((x) => <Box key={x} size={[0.16, 1.7, 0.16]} color="#a77b5c" position={[x, 0.85, 0]} />)}
      <Box size={[3.3, 1.15, 0.12]} color="#c99a74" position={[0, 1.2, 0]} />
      <Box size={[3.1, 0.95, 0.06]} color="#fff6e3" position={[0, 1.2, 0.07]} />
      <Text font={fontUrl} fontSize={0.34} color={INK} position={[0, 1.33, 0.11]} anchorX="center" anchorY="middle">
        {first}
      </Text>
      <Text font={fontUrl} fontSize={0.13} color="#5d6b60" position={[0, 1.0, 0.11]} anchorX="center" anchorY="middle" letterSpacing={0.12}>
        {profile.role.toUpperCase()}
      </Text>
      {[-1.4, 1.4].map((x) => <mesh key={x} geometry={GEO.ico} scale={0.12} position={[x, 1.78, 0]} material={mat('#f7b8cc')} castShadow />)}
    </group>
  )
}

const MODELS = { about: Greenhouse, projects: Workshop, contact: Cottage, home: WelcomeSign }

export default function Buildings({ onStation }) {
  return (
    <>
      {STATIONS.map((s) => {
        const Model = MODELS[s.id]
        return (
          <Station key={s.id} station={s} onStation={onStation}>
            <Model />
          </Station>
        )
      })}
      <Mailbox />
    </>
  )
}
