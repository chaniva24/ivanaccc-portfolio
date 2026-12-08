import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import Logo from './Logo.jsx'
import { profile } from '../data/profile.js'

// Floating side panel on desktop, bottom sheet on phones. Pages render inside it.
export default function Panel() {
  const { pathname } = useLocation()
  const body = useRef(null)
  const [tall, setTall] = useState(false)

  useEffect(() => {
    body.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <aside className={`panel ${tall ? 'is-tall' : ''}`} aria-label="Page content">
      <button className="panel__grip" onClick={() => setTall((t) => !t)} aria-label={tall ? 'Shrink panel' : 'Expand panel'}>
        <span />
      </button>
      <div className="panel__head">
        <span className="chip panel__chip">
          <Logo size={24} initials={profile.initials} /> {profile.name}
        </span>
        <Link to="/" className="btn btn--small">✕ Back to garden</Link>
      </div>
      <div className="panel__body" ref={body}>
        <Outlet />
      </div>
    </aside>
  )
}
