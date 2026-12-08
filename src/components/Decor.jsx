// Small hand-drawn style decorations used around the site.

export function Squiggle({ color = 'var(--ink)', width = 160, className = '' }) {
  return (
    <svg className={`squiggle ${className}`} viewBox="0 0 160 16" width={width} height={width / 10} aria-hidden="true">
      <path
        d="M2 10 C 12 2, 22 2, 32 9 S 52 16, 62 9 S 82 2, 92 9 S 112 16, 122 9 S 142 2, 158 8"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Sparkle({ size = 28, color = 'var(--butter)', className = '', style }) {
  return (
    <svg className={`sparkle ${className}`} style={style} viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <path
        d="M16 2 C17 11 21 15 30 16 C21 17 17 21 16 30 C15 21 11 17 2 16 C11 15 15 11 16 2Z"
        fill={color}
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Blob({ color = 'var(--mint)', className = '', style }) {
  return (
    <svg className={`blob ${className}`} style={style} viewBox="0 0 200 200" aria-hidden="true">
      <path
        d="M47.3,-58.1C60.3,-46.4,69.1,-30.4,72.4,-13.2C75.7,4,73.5,22.4,64.4,36.5C55.3,50.6,39.3,60.4,22,66.3C4.7,72.2,-13.9,74.2,-30.6,68.3C-47.3,62.4,-62.1,48.6,-69.6,31.6C-77.1,14.6,-77.3,-5.6,-70.2,-22.3C-63.1,-39,-48.7,-52.2,-33.4,-63.2C-18.1,-74.2,-1.9,-83,13.6,-80.6C29.1,-78.2,34.3,-69.8,47.3,-58.1Z"
        transform="translate(100 100)"
        fill={color}
      />
    </svg>
  )
}

export function Flower({ size = 28, petal = 'var(--rose)', center = 'var(--butter)', className = '', style }) {
  return (
    <svg className={`flower ${className}`} style={style} viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="20" cy="10" rx="6.5" ry="9" fill={petal} stroke="var(--ink)" strokeWidth="2" transform={`rotate(${a} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="5.5" fill={center} stroke="var(--ink)" strokeWidth="2" />
    </svg>
  )
}

export function Tape({ color = 'var(--butter)', className = '', style }) {
  return <span className={`tape ${className}`} style={{ '--tape': color, ...style }} aria-hidden="true" />
}
