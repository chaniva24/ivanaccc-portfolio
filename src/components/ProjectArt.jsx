// Generates a unique Bauhaus-meets-pastel cover for each project from its id.
// Same id -> same artwork, every time. No images needed.

const PALETTE = ['var(--lavender)', 'var(--mint)', 'var(--peach)', 'var(--butter)', 'var(--sky)', 'var(--rose)']

function hash(str) {
  let h = 2166136261
  for (const c of str) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function seeded(seed) {
  let s = seed || 1
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

function Shape({ kind, x, y, s, fill, rot }) {
  const cx = x + s / 2
  const cy = y + s / 2
  const t = `rotate(${rot} ${cx} ${cy})`
  const stroke = { stroke: 'var(--ink)', strokeWidth: 2.5 }
  switch (kind) {
    case 'circle':
      return <circle cx={cx} cy={cy} r={s * 0.36} fill={fill} {...stroke} />
    case 'quarter':
      return <path d={`M${x + 10} ${y + 10}H${x + s - 10}A${s - 20} ${s - 20} 0 0 1 ${x + 10} ${y + s - 10}Z`} fill={fill} transform={t} {...stroke} />
    case 'half':
      return <path d={`M${x + 12} ${cy}A${s / 2 - 12} ${s / 2 - 12} 0 0 1 ${x + s - 12} ${cy}Z`} fill={fill} transform={t} {...stroke} />
    case 'square':
      return <rect x={x + 18} y={y + 18} width={s - 36} height={s - 36} rx="6" fill={fill} transform={`rotate(${rot / 6} ${cx} ${cy})`} {...stroke} />
    case 'stripes':
      return (
        <g transform={t} {...stroke} strokeLinecap="round">
          {[0.3, 0.5, 0.7].map((k) => (
            <line key={k} x1={x + 18} y1={y + s * k} x2={x + s - 18} y2={y + s * k} />
          ))}
        </g>
      )
    case 'dots':
      return (
        <g fill="var(--ink)">
          {[0.3, 0.5, 0.7].flatMap((a) => [0.3, 0.5, 0.7].map((b) => <circle key={`${a}${b}`} cx={x + s * a} cy={y + s * b} r="3" />))}
        </g>
      )
    default:
      return null
  }
}

export default function ProjectArt({ id, color = 'lavender', label, cols = 4 }) {
  const W = cols * 100
  const rand = seeded(hash(id))
  const kinds = ['circle', 'quarter', 'half', 'square', 'stripes', 'dots', 'circle', 'quarter']
  const cells = []
  const s = 100
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < cols; col++) {
      if (rand() < 0.18) continue
      cells.push({
        kind: kinds[Math.floor(rand() * kinds.length)],
        x: col * s,
        y: row * s,
        fill: PALETTE[Math.floor(rand() * PALETTE.length)],
        rot: Math.floor(rand() * 4) * 90,
      })
    }
  }

  return (
    <svg className="project-art" viewBox={`0 0 ${W} 300`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={label ? `Cover art for ${label}` : 'Project cover art'}>
      <rect width={W} height="300" fill={`var(--${color})`} />
      <g opacity="0.25" stroke="var(--ink)" strokeWidth="1">
        {Array.from({ length: cols - 1 }, (_, k) => (k + 1) * 100).map((x) => <line key={`v${x}`} x1={x} y1="0" x2={x} y2="300" />)}
        {[100, 200].map((y) => <line key={`h${y}`} x1="0" y1={y} x2={W} y2={y} />)}
      </g>
      {cells.map((c, i) => (
        <Shape key={i} {...c} s={s} />
      ))}
    </svg>
  )
}
