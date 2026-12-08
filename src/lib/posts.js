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
// Photos go in public/hobbies/<hobby-id>/. Once signed in at /login (see src/lib/github.js) you can
// write posts from the hobby page itself, on the live site or your phone — it commits files in
// exactly this format to the GitHub repo, and GitHub Pages rebuilds the site.

const files = import.meta.glob('/src/content/hobbies/*/*.md', { query: '?raw', import: 'default', eager: true })

export function parsePost(hobby, slug, raw) {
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

export function serializePost({ title, date, photos, body }) {
  const one = (s) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim()
  return `---\ntitle: ${one(title)}\ndate: ${date}\nphotos: ${photos.join(', ')}\n---\n\n${String(body ?? '').replace(/\r\n/g, '\n').trim()}\n`
}

export const sortPosts = (list) =>
  [...list].sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug))

const all = Object.entries(files).map(([f, raw]) => {
  const [, hobby, slug] = f.match(/hobbies\/([^/]+)\/([^/]+)\.md$/)
  return parsePost(hobby, slug, raw)
})

export function postsFor(hobbyId) {
  return sortPosts(all.filter((p) => p.hobby === hobbyId))
}

// Photos are stored as "/hobbies/<id>/x.jpg". On GitHub Pages the site lives under a sub-path, so
// prefix the base. `live` (signed in) reads straight from the repo, so a photo you just posted
// shows before the rebuild finishes.
export function photoSrc(path, live) {
  if (/^(blob:|https?:)/.test(path)) return path
  if (live) return live.rawUrl(`public${path}`)
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}

export function formatDate(d) {
  const t = new Date(`${d}T00:00:00`)
  return isNaN(t) ? d : t.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })
}
