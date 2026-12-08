// Hobby blog posts live as Markdown files in src/content/hobbies/<hobby-id>/<slug>.md
//
//   ---
//   title: My first sourdough
//   date: 2026-12-09
//   photos: /hobbies/baking/loaf.jpg, /hobbies/baking/crumb.jpg
//   ---
//
//   Text of the post. **bold**, *italic*, [links](https://…), "- " lists and "## " headings work.
//
// Photos go in public/hobbies/<hobby-id>/. While `npm run dev` runs you can also write posts
// from the hobby page itself — it saves files in exactly this format.

const files = import.meta.glob('/src/content/hobbies/*/*.md', { query: '?raw', import: 'default', eager: true })

function parse(file, raw) {
  const [, hobby, slug] = file.match(/hobbies\/([^/]+)\/([^/]+)\.md$/)
  const meta = {}
  let body = raw
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (fm) {
    body = raw.slice(fm[0].length)
    for (const line of fm[1].split(/\r?\n/)) {
      const i = line.indexOf(':')
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim()
    }
  }
  return {
    hobby,
    slug,
    title: meta.title || '',
    date: meta.date || '',
    photos: (meta.photos || '').split(',').map((p) => p.trim()).filter(Boolean),
    body: body.trim(),
  }
}

const all = Object.entries(files).map(([f, raw]) => parse(f, raw))

export function postsFor(hobbyId) {
  return all
    .filter((p) => p.hobby === hobbyId)
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug))
}

export function formatDate(d) {
  const t = new Date(`${d}T00:00:00`)
  return isNaN(t) ? d : t.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })
}
