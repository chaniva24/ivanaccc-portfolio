// Dev-only "garden editor" — lets the hobby pages save posts and photos straight into the
// project while `npm run dev` is running. It does NOT exist in the built site, so visitors
// can only read. Posts land in src/content/hobbies/<hobby>/<slug>.md, photos in public/hobbies/<hobby>/.
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'

const ID = /^[a-z0-9][a-z0-9-]{0,80}$/
const IMG_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif'])
const MAX_BYTES = 15 * 1024 * 1024

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BYTES) {
        reject(new Error('File too large (max 15 MB)'))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'post'

const oneLine = (s) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim()

async function exists(p) {
  try {
    await fs.access(p)
    return true
  } catch {
    return false
  }
}

export default function gardenEditor() {
  return {
    name: 'garden-editor',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root
      const postsDir = (h) => path.join(root, 'src/content/hobbies', h)
      const photosDir = (h) => path.join(root, 'public/hobbies', h)
      // photo urls must point inside this hobby's folder
      const photoPath = (h, url) => {
        const prefix = `/hobbies/${h}/`
        if (typeof url !== 'string' || !url.startsWith(prefix)) return null
        const name = url.slice(prefix.length)
        if (!/^[a-z0-9._-]+$/i.test(name) || name.includes('..')) return null
        return path.join(photosDir(h), name)
      }

      server.middlewares.use('/__garden', async (req, res) => {
        const send = (code, data) => {
          res.statusCode = code
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
        }
        try {
          // only accept requests from this page on this machine
          const origin = req.headers.origin
          if (req.method !== 'POST' || req.headers['x-garden'] !== '1') return send(403, { error: 'Forbidden' })
          if (origin && !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin))
            return send(403, { error: 'Forbidden origin' })

          const url = new URL(req.url, 'http://x')
          const route = url.pathname

          if (route === '/upload') {
            const hobby = url.searchParams.get('hobby') || ''
            const ext = (url.searchParams.get('ext') || '').toLowerCase()
            if (!ID.test(hobby) || !IMG_EXT.has(ext)) return send(400, { error: 'Bad hobby or file type' })
            const buf = await readBody(req)
            if (!buf.length) return send(400, { error: 'Empty file' })
            const name = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}.${ext}`
            await fs.mkdir(photosDir(hobby), { recursive: true })
            await fs.writeFile(path.join(photosDir(hobby), name), buf)
            return send(200, { url: `/hobbies/${hobby}/${name}` })
          }

          const data = JSON.parse((await readBody(req)).toString('utf8') || '{}')
          const hobby = data.hobby
          if (!ID.test(hobby || '')) return send(400, { error: 'Bad hobby' })

          if (route === '/save') {
            const title = oneLine(data.title)
            const date = /^\d{4}-\d{2}-\d{2}$/.test(data.date) ? data.date : new Date().toISOString().slice(0, 10)
            const photos = (Array.isArray(data.photos) ? data.photos : []).filter((p) => photoPath(hobby, p))
            const body = String(data.body ?? '').replace(/\r\n/g, '\n').trim()
            if (!title && !body && !photos.length) return send(400, { error: 'Nothing to save yet' })

            let slug = data.slug
            if (slug && !ID.test(slug)) return send(400, { error: 'Bad slug' })
            if (!slug) {
              const base = `${date}-${slugify(title || 'note')}`
              slug = base
              for (let i = 2; await exists(path.join(postsDir(hobby), `${slug}.md`)); i++) slug = `${base}-${i}`
            }
            const md = `---\ntitle: ${title}\ndate: ${date}\nphotos: ${photos.join(', ')}\n---\n\n${body}\n`
            await fs.mkdir(postsDir(hobby), { recursive: true })
            await fs.writeFile(path.join(postsDir(hobby), `${slug}.md`), md)
            return send(200, { slug })
          }

          if (route === '/delete') {
            if (!ID.test(data.slug || '')) return send(400, { error: 'Bad slug' })
            await fs.rm(path.join(postsDir(hobby), `${data.slug}.md`), { force: true })
            for (const p of Array.isArray(data.photos) ? data.photos : []) {
              const file = photoPath(hobby, p)
              if (file) await fs.rm(file, { force: true })
            }
            return send(200, { ok: true })
          }

          if (route === '/unlink') {
            const file = photoPath(hobby, data.photo)
            if (file) await fs.rm(file, { force: true })
            return send(200, { ok: true })
          }

          send(404, { error: 'Unknown action' })
        } catch (e) {
          send(500, { error: e.message })
        }
      })
    },
  }
}
