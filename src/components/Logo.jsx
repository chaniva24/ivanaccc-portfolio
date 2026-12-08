// Custom logo mark: a wobbly pastel blob with your initials + a little flower pinned on top.
export default function Logo({ size = 44, initials = 'YN' }) {
  return (
    <svg className="logo-mark" viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <path
        d="M34 6C48 4 60 16 58 31 57 45 47 58 31 58 16 59 4 47 6 32 7 18 20 8 34 6Z"
        fill="var(--lavender)"
        stroke="var(--ink)"
        strokeWidth="2.5"
      />
      <g className="logo-flower">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="52" cy="7.5" rx="3.6" ry="5" fill="var(--rose)" stroke="var(--ink)" strokeWidth="1.8" transform={`rotate(${a} 52 13)`} />
        ))}
        <circle cx="52" cy="13" r="3.4" fill="var(--butter)" stroke="var(--ink)" strokeWidth="1.8" />
      </g>
      <text
        x="31"
        y="40"
        textAnchor="middle"
        fontFamily="Fraunces Variable, Georgia, serif"
        fontStyle="italic"
        fontWeight="700"
        fontSize="22"
        fill="var(--ink)"
      >
        {initials}
      </text>
      <path d="M18 46h26" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 5" />
    </svg>
  )
}
