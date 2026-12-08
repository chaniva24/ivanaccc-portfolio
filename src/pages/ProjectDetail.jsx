import { Link, useParams } from 'react-router-dom'
import { projects } from '../data/projects.js'
import ProjectArt from '../components/ProjectArt.jsx'
import { Tape } from '../components/Decor.jsx'
import NotFound from './NotFound.jsx'
import '../styles/projects.css'

export default function ProjectDetail() {
  const { id } = useParams()
  const idx = projects.findIndex((p) => p.id === id)
  if (idx === -1) return <NotFound />
  const p = projects[idx]
  const next = projects[(idx + 1) % projects.length]

  return (
    <article className="container detail">
      <Link to="/projects" className="back-link mono">← back to all projects</Link>

      <header className="detail__head">
        <p className="eyebrow mono">
          <span className="eyebrow__num">{String(idx + 1).padStart(2, '0')}</span> // case file · {p.category}
        </p>
        <h1 className="page-title">{p.title}</h1>
        <p className="page-subtitle">{p.tagline}</p>
      </header>

      <div className="detail__cover">
        <Tape color="var(--butter)" style={{ top: -12, left: '8%', transform: 'rotate(-5deg)' }} />
        <Tape color="var(--rose)" style={{ top: -12, right: '8%', transform: 'rotate(4deg)' }} />
        {p.image ? <img src={p.image} alt={`Screenshot of ${p.title}`} /> : <ProjectArt id={p.id} color={p.color} label={p.title} cols={5} />}
      </div>

      <div className="detail__grid">
        <aside className="detail__meta">
          <dl>
            <div><dt className="mono">year</dt><dd>{p.year}</dd></div>
            <div><dt className="mono">role</dt><dd>{p.role}</dd></div>
            <div><dt className="mono">duration</dt><dd>{p.duration}</dd></div>
            <div>
              <dt className="mono">stack</dt>
              <dd>
                <ul className="chip-row">
                  {p.stack.map((t) => <li key={t} className="chip chip--sm">{t}</li>)}
                </ul>
              </dd>
            </div>
          </dl>
          <div className="btn-row btn-row--stack">
            {p.links?.demo && <a className="btn btn--primary" href={p.links.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
            {p.links?.code && <a className="btn" href={p.links.code} target="_blank" rel="noreferrer">Source code ↗</a>}
          </div>
        </aside>

        <div className="detail__body">
          <h2 className="mono">// overview</h2>
          <p className="lead">{p.description}</p>
          <h2 className="mono">// highlights</h2>
          <ul className="highlights">
            {p.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
        </div>
      </div>

      <Link to={`/projects/${next.id}`} className="next-project">
        <span className="mono muted">next case file →</span>
        <strong>{next.title}</strong>
        <span>{next.tagline}</span>
      </Link>
    </article>
  )
}
