import { useState } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../data/profile.js'
import { SEEDS } from '../world/layout.js'
import { Squiggle } from '../components/Decor.jsx'

const firstName = profile.name.split(' ')[0]

export default function Welcome() {
  const [open, setOpen] = useState(() => sessionStorage.getItem('welcome-hidden') !== '1')
  const toggle = (v) => {
    setOpen(v)
    sessionStorage.setItem('welcome-hidden', v ? '0' : '1')
  }

  if (!open)
    return (
      <button className="welcome-pill" onClick={() => toggle(true)}>
        👋 Hi, I’m {firstName}
      </button>
    )

  return (
    <section className="welcome" aria-label="Introduction">
      <button className="welcome__close" onClick={() => toggle(false)} aria-label="Hide introduction">
        ✕
      </button>
      <p className="status-pill mono">
        <span className="status-dot" /> {profile.status}
      </p>
      <h1 className="welcome__title">
        Hi, I’m <em>{firstName}</em>
      </h1>
      <Squiggle width={130} />
      <p className="welcome__role">{profile.role} · {profile.year}</p>
      <p className="welcome__sub">{profile.subtitle}</p>
      <div className="btn-row">
        <Link to="/projects" className="btn btn--primary">My projects →</Link>
        <Link to="/about" className="btn">About me</Link>
        <Link to="/contact" className="btn btn--ghost">Say hello</Link>
      </div>
      <p className="welcome__hint mono">
        tap / click to walk · hold &amp; drag to lead · find {SEEDS.length} golden seeds 🌱
      </p>
    </section>
  )
}
