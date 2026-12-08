import { Link } from 'react-router-dom'
import { profile } from '../data/profile.js'
import { postsFor } from '../lib/posts.js'
import PageHeader from '../components/PageHeader.jsx'
import Logo from '../components/Logo.jsx'
import { Tape, Sparkle } from '../components/Decor.jsx'
import '../styles/about.css'

// pseudo-barcode from the name, purely decorative
const bars = Array.from(profile.name + profile.university).map((c, i) => ((c.charCodeAt(0) + i) % 4) + 1)

export default function About() {
  return (
    <>
      <PageHeader
        index="02"
        label="about"
        title="A little about"
        highlight="me"
        color="var(--peach)"
        subtitle={`${profile.year} ${profile.degree} student at ${profile.university}.`}
      />

      <section className="container about-intro">
        <aside className="id-card" aria-label="Student card">
          <Tape color="var(--mint)" style={{ top: -12, left: 24, transform: 'rotate(-6deg)' }} />
          <div className="id-card__head">
            <span className="mono">STUDENT · SE · {profile.graduation}</span>
            <Sparkle size={18} color="var(--butter)" />
          </div>
          <div className="id-card__main">
            <div className="id-card__photo">
              {/* Swap for <img src="/me.jpg" alt="..." /> if you have a photo */}
              <Logo size={88} initials={profile.initials} />
            </div>
            <div>
              <h2>{profile.name}</h2>
              {profile.fullName && <p className="mono muted">{profile.fullName}</p>}
              <p className="muted">{profile.role}</p>
            </div>
          </div>
          <dl className="id-card__info">
            <div><dt className="mono">Uni</dt><dd>{profile.university}</dd></div>
            <div><dt className="mono">Degree</dt><dd>{profile.degree}</dd></div>
            <div><dt className="mono">Year</dt><dd>{profile.year}</dd></div>
            <div><dt className="mono">Based</dt><dd>{profile.location}</dd></div>
          </dl>
          <div className="barcode" aria-hidden="true">
            {bars.map((w, i) => <span key={i} style={{ width: w * 1.5 }} />)}
          </div>
        </aside>

        <div className="about-bio">
          {profile.bio.map((para, i) => (
            <p key={i} className={i === 0 ? 'lead' : ''}>{para}</p>
          ))}
          <ul className="facts">
            {profile.quickFacts.map((f) => (
              <li key={f.label}>
                <span className="mono muted">{f.label}</span>
                <strong>{f.value}</strong>
              </li>
            ))}
          </ul>
          <div className="btn-row">
            <Link to="/projects" className="btn btn--primary">See my projects →</Link>
            <a href={profile.cvUrl} className="btn" target="_blank" rel="noreferrer">Download CV ↓</a>
          </div>
        </div>
      </section>

      <section className="section container">
        <p className="eyebrow mono"><span className="eyebrow__num">⌘</span> // toolkit</p>
        <h2 className="section__title">Skills &amp; tools</h2>
        <div className="skills">
          {Object.entries(profile.skills).map(([group, items], i) => (
            <div key={group} className="skill-group" style={{ '--c': ['var(--lavender)', 'var(--mint)', 'var(--peach)', 'var(--sky)'][i % 4] }}>
              <h3 className="mono">{group.toLowerCase()}/</h3>
              <ul className="chip-row">
                {items.map((s) => <li key={s} className="chip">{s}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section container">
        <p className="eyebrow mono"><span className="eyebrow__num">⏱</span> // git log --journey</p>
        <h2 className="section__title">Experience</h2>
        <div className="exp-groups">
          {profile.experience.map((g) => (
            <div key={g.title} className="exp-group" style={{ '--dot': g.color }}>
              <h3 className="exp-group__title">
                <span className="exp-group__icon" aria-hidden="true">{g.icon}</span> {g.title}
              </h3>
              <ol className="timeline">
                {g.items.map((j, i) => (
                  <li key={i} className="timeline__item">
                    <span className="timeline__dot" />
                    <span className="mono timeline__when">{j.when}</span>
                    <div className="timeline__card">
                      <h3>{j.title}</h3>
                      <p className="mono muted">@ {j.place}</p>
                      <p>{j.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section className="section container">
        <p className="eyebrow mono"><span className="eyebrow__num">♡</span> // off the clock</p>
        <h2 className="section__title">Hobbies &amp; <span className="hl" style={{ '--hl': 'var(--rose)' }}>side quests</span></h2>
        <ul className="hobbies">
          {profile.hobbies.map((h, i) => {
            const n = postsFor(h.id).length
            return (
              <li key={h.id} className="hobby" style={{ '--c': h.color, '--r': `${((i % 3) - 1) * 2.5}deg` }}>
                <Link to={`/about/hobbies/${h.id}`} className="hobby__link">
                  <span className="hobby__icon" aria-hidden="true">{h.icon}</span>
                  <h3>{h.title}</h3>
                  <p>{h.note}</p>
                  <span className="hobby__open mono">{n ? `${n} ${n === 1 ? 'entry' : 'entries'} · ` : ''}open →</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
