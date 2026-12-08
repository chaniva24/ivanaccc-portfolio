import { Link } from 'react-router-dom'
import ProjectArt from './ProjectArt.jsx'

export default function ProjectCard({ project, index = 0 }) {
  return (
    <Link to={`/projects/${project.id}`} className="project-card" style={{ '--i': index }}>
      <div className="project-card__art">
        {project.image ? (
          <img src={project.image} alt={`Screenshot of ${project.title}`} loading="lazy" />
        ) : (
          <ProjectArt id={project.id} color={project.color} label={project.title} />
        )}
        <span className="project-card__cat mono">{project.category}</span>
      </div>
      <div className="project-card__body">
        <div className="project-card__top">
          <h3>{project.title}</h3>
          <span className="mono muted">{project.year}</span>
        </div>
        <p>{project.tagline}</p>
        <ul className="chip-row" aria-label="Tech stack">
          {project.stack.slice(0, 4).map((t) => (
            <li key={t} className="chip chip--sm">{t}</li>
          ))}
        </ul>
        <span className="project-card__more mono">open case file →</span>
      </div>
    </Link>
  )
}
