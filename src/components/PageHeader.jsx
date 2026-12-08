import { Squiggle } from './Decor.jsx'

export default function PageHeader({ index, label, title, highlight, subtitle, color = 'var(--lavender)' }) {
  return (
    <header className="page-header container">
      <p className="eyebrow mono">
        <span className="eyebrow__num">{index}</span> // {label}
      </p>
      <h1 className="page-title">
        {title}{' '}
        {highlight && (
          <span className="hl" style={{ '--hl': color }}>
            {highlight}
          </span>
        )}
      </h1>
      <Squiggle color="var(--ink)" width={140} />
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </header>
  )
}
