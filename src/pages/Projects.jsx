import { useState } from 'react'
import { projects, categories } from '../data/projects.js'
import PageHeader from '../components/PageHeader.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import '../styles/projects.css'

export default function Projects() {
  const [filter, setFilter] = useState('All')
  const list = filter === 'All' ? projects : projects.filter((p) => p.category === filter)

  return (
    <>
      <PageHeader
        index="03"
        label="projects"
        title="Things I’ve"
        highlight="planted"
        color="var(--mint)"
        subtitle="A collection of apps, tools and experiments, from hackathon builds to coursework I'm proud of. Wander down the path and click any card to open its case file."
      />
      <section className="container">
        <div className="filters" role="toolbar" aria-label="Filter projects by category">
          {categories.map((c) => (
            <button
              key={c}
              className={`filter ${filter === c ? 'is-active' : ''}`}
              onClick={() => setFilter(c)}
              aria-pressed={filter === c}
            >
              {c}
            </button>
          ))}
          <span className="mono muted filters__count">
            {String(list.length).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
        </div>
        <div className="project-grid" key={filter}>
          {list.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
        </div>
      </section>
    </>
  )
}
