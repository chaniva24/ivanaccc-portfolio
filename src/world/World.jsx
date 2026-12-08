import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Island from './Island.jsx'
import Buildings from './Buildings.jsx'
import Player, { resolve } from './Player.jsx'
import Seeds from './Seeds.jsx'
import { Trees, Flowers, Rocks, Petals, Butterflies, Clouds } from './Nature.jsx'
import { STATIONS, SCREEN_RIGHT, SCREEN_UP } from './layout.js'

const CAM_OFFSET = new THREE.Vector3(20, 20, 20)

// camera follows the gardener and shifts so they stay visible next to open panels
function CameraRig({ playerRef, layout }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3(0, 0, 3))
  const want = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => {
    const zoom = Math.max(25, Math.min(47, Math.min(size.width, size.height * 1.35) / 19))
    camera.zoom = zoom
    camera.updateProjectionMatrix()
  }, [camera, size])
  useFrame((_, dt) => {
    const p = playerRef.current
    want.set(p.x, 0.6, p.z)
    const z = camera.zoom
    if (layout.panel === 'side') want.addScaledVector(new THREE.Vector3(...SCREEN_RIGHT), layout.panelW / 2 / z)
    if (layout.panel === 'sheet') want.addScaledVector(new THREE.Vector3(...SCREEN_UP), -(size.height * 0.28) / z / 0.82)
    look.current.lerp(want, 1 - Math.exp(-dt * 3.5))
    camera.position.copy(look.current).add(CAM_OFFSET)
    camera.lookAt(look.current)
  })
  return null
}

function Scene({ onNavigate, pathname, layout, lowPower }) {
  const playerRef = useRef(new THREE.Vector3(0.6, 0, 3.4))
  const targetRef = useRef(null)
  const pendingRef = useRef(null)
  const dragging = useRef(false)

  const arrive = useCallback((station) => onNavigate(station.route), [onNavigate])

  const goTo = useCallback((point, station = null) => {
    targetRef.current = resolve(new THREE.Vector3(point.x, 0, point.z))
    pendingRef.current = station
  }, [])

  // clicking a building walks to its door, then opens its page
  const onStation = useCallback(
    (station, direct = false) => {
      const p = playerRef.current
      const atDoor = Math.hypot(p.x - station.door[0], p.z - station.door[2]) < 1.8
      if (direct || atDoor) {
        onNavigate(station.route)
        if (!atDoor) goTo({ x: station.door[0], z: station.door[2] })
      } else {
        goTo({ x: station.door[0], z: station.door[2] }, station)
      }
    },
    [goTo, onNavigate],
  )

  // using the nav also walks the gardener to that building
  useEffect(() => {
    const s = STATIONS.find((st) => st.route !== '/' && pathname.startsWith(st.route))
    if (!s) return
    const p = playerRef.current
    if (Math.hypot(p.x - s.door[0], p.z - s.door[2]) > 1.8) goTo({ x: s.door[0], z: s.door[2] })
  }, [pathname, goTo])

  return (
    <>
      <color attach="background" args={['#a8d8d0']} />
      <hemisphereLight args={['#fff8ea', '#b6d7a5', 1.1]} />
      <directionalLight
        position={[9, 16, 7]}
        intensity={1.9}
        color="#fff4e0"
        castShadow
        shadow-mapSize={lowPower ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <CameraRig playerRef={playerRef} layout={layout} />

      {/* invisible ground that turns clicks / drags into walking targets */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        onPointerDown={(e) => {
          e.stopPropagation()
          dragging.current = true
          e.target.setPointerCapture?.(e.pointerId)
          goTo(e.point)
        }}
        onPointerMove={(e) => {
          if (dragging.current) goTo(e.point)
        }}
        onPointerUp={(e) => {
          dragging.current = false
          e.target.releasePointerCapture?.(e.pointerId)
        }}
      >
        <planeGeometry args={[90, 90]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <Island />
      <Trees />
      <Flowers />
      <Rocks />
      <Buildings onStation={onStation} />
      <Seeds playerRef={playerRef} />
      <Player playerRef={playerRef} targetRef={targetRef} pendingRef={pendingRef} onArrive={arrive} />
      <Butterflies playerRef={playerRef} />
      {!lowPower && <Petals />}
      <Clouds />
    </>
  )
}

export default function World(props) {
  const lowPower = useMemo(() => typeof window !== 'undefined' && (window.innerWidth < 700 || window.matchMedia('(prefers-reduced-motion: reduce)').matches), [])
  return (
    <Canvas
      className="world-canvas"
      orthographic
      shadows
      flat
      dpr={[1, lowPower ? 1.5 : 2]}
      camera={{ position: [20, 20, 23.4], zoom: 40, near: 0.1, far: 200 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <Scene {...props} lowPower={lowPower} />
    </Canvas>
  )
}
