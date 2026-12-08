// A tiny, safe Markdown renderer for hobby posts (no raw HTML is ever injected).
// Supports: ## headings, - lists, > quotes, **bold**, *italic*, `code`, [links](url), blank-line paragraphs.

const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g

function safeHref(url) {
  return /^(https?:|mailto:|\/|#)/i.test(url) ? url : '#'
}

function inline(text, keyBase) {
  return text.split(INLINE).map((part, i) => {
    const k = `${keyBase}-${i}`
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={k}>{part.slice(2, -2)}</strong>
    if (/^\*[^*]+\*$/.test(part)) return <em key={k}>{part.slice(1, -1)}</em>
    if (/^`[^`]+`$/.test(part)) return <code key={k}>{part.slice(1, -1)}</code>
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (link) {
      const href = safeHref(link[2])
      const external = /^https?:/i.test(href)
      return (
        <a key={k} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
          {link[1]}
        </a>
      )
    }
    return part
  })
}

function withBreaks(lines, keyBase) {
  return lines.flatMap((l, i) => (i ? [<br key={`${keyBase}-br${i}`} />, ...inline(l, `${keyBase}-${i}`)] : inline(l, `${keyBase}-${i}`)))
}

const kind = (l) => (/^\s*[-*]\s+/.test(l) ? 'ul' : /^>\s?/.test(l) ? 'quote' : /^#{1,3}\s+/.test(l) ? 'h' : 'p')

// split text into runs of the same kind (so a list right under a sentence still becomes a list)
function toBlocks(text) {
  const out = []
  for (const para of text.split(/\n\s*\n/)) {
    for (const line of para.split('\n')) {
      if (!line.trim()) continue
      const k = kind(line)
      const last = out[out.length - 1]
      if (last && last.k === k && k !== 'h' && !last.closed) last.lines.push(line)
      else out.push({ k, lines: [line] })
    }
    if (out.length) out[out.length - 1].closed = true
  }
  return out
}

export default function Markdown({ text }) {
  return (
    <div className="md">
      {toBlocks(text).map(({ k, lines }, i) => {
        if (k === 'h') {
          const [, hashes, t] = lines[0].match(/^(#{1,3})\s+(.*)$/)
          return hashes.length === 1 ? <h3 key={i}>{inline(t, i)}</h3> : <h4 key={i}>{inline(t, i)}</h4>
        }
        if (k === 'ul')
          return (
            <ul key={i}>
              {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-*]\s+/, ''), `${i}-${j}`)}</li>)}
            </ul>
          )
        if (k === 'quote') return <blockquote key={i}>{withBreaks(lines.map((l) => l.replace(/^>\s?/, '')), i)}</blockquote>
        return <p key={i}>{withBreaks(lines, i)}</p>
      })}
    </div>
  )
}
