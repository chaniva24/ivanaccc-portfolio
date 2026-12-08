import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import Hud from './components/Hud.jsx'
import Panel from './components/Panel.jsx'
import Toast from './components/Toast.jsx'
import Welcome from './pages/Welcome.jsx'
import About from './pages/About.jsx'
import Projects from './pages/Projects.jsx'
import ProjectDetail from './pages/ProjectDetail.jsx'
import Contact from './pages/Contact.jsx'
import Hobby from './pages/Hobby.jsx'
import NotFound from './pages/NotFound.jsx'
import Login from './pages/Login.jsx'

// three.js is big, so the world loads in its own chunk while the UI shows right away
const World = lazy(() => import('./world/World.jsx'))

function useIsMobile() {
  const q = '(max-width: 820px)'
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

class WorldBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <div className="world-fallback">
          <p>🌱 Your browser couldn’t grow the 3D garden, but everything is still here: use the menu above.</p>
        </div>
      )
    return this.props.children
  }
}

function Loading() {
  return (
    <div className="world-fallback">
      <span className="sprout" aria-hidden="true">🌱</span>
      <p className="mono">planting the garden…</p>
    </div>
  )
}

export default function App() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const panelOpen = pathname !== '/'
  const layout = { panel: panelOpen ? (isMobile ? 'sheet' : 'side') : 'none', panelW: 476 }

  const current = useRef(pathname)
  current.current = pathname
  const onNavigate = useCallback(
    (to) => {
      if (to !== current.current) navigate(to)
    },
    [navigate],
  )

  return (
    <div className="stage">
      <WorldBoundary>
        <Suspense fallback={<Loading />}>
          <World onNavigate={onNavigate} pathname={pathname} layout={layout} />
        </Suspense>
      </WorldBoundary>

      <Hud />

      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route element={<Panel />}>
          <Route path="/about" element={<About />} />
          <Route path="/about/hobbies/:id" element={<Hobby />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>

      <Toast />
    </div>
  )
}
