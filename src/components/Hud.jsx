import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Logo from './Logo.jsx'
import Bgm from './Bgm.jsx'
import { profile } from '../data/profile.js'
import { useGarden, gardenStore } from '../lib/store.js'
import { SEEDS } from '../world/layout.js'

export default function Hud() {
  const found = useGarden((s) => s.seeds.size)
  const [help, setHelp] = useState(false)

  return (
    <>
      <Link to="/" className="hud-badge" aria-label={`${profile.name}, home`}>
        <Logo size={38} initials={profile.initials} />
        <span className="hud-badge__text">
          <strong>{profile.name}</strong>
          <span className="mono">{profile.role.toLowerCase()}</span>
        </span>
      </Link>

      <nav className="hud-nav" aria-label="Main">
        <NavLink to="/about">About</NavLink>
        <NavLink to="/projects">Projects</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>

      <div className="hud-corner">
        <button className="hud-btn" onClick={() => setHelp((h) => !h)} aria-expanded={help} aria-label="How to explore">
          ?
        </button>
        <div className="hud-btn hud-seeds" title="Golden seeds found">
          <span aria-hidden="true">🌱</span>
          <span className="mono">
            {found}/{SEEDS.length}
          </span>
        </div>
        <Bgm />
        {help && (
          <div className="help-card" role="dialog" aria-label="How to explore">
            <h3>How to explore</h3>
            <ul>
              <li><b>Tap / click</b> the ground to walk there</li>
              <li><b>Hold &amp; drag</b> and the gardener follows you</li>
              <li><b>WASD / arrow keys</b> also work</li>
              <li>Walk to a <b>building</b> and press <b>Enter</b> or tap its label to open it</li>
              <li>Find all <b>{SEEDS.length} golden seeds</b> to make the garden bloom</li>
            </ul>
            <div className="help-card__row">
              {found > 0 && (
                <button className="btn btn--small btn--ghost" onClick={() => gardenStore.resetSeeds()}>
                  Replant seeds
                </button>
              )}
              <button className="btn btn--small" onClick={() => setHelp(false)}>Got it</button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
