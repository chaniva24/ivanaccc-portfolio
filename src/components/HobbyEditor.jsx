// Only loaded when you're signed in (see Hobby.jsx). Saves posts + photos to the GitHub repo.
import { useEffect, useRef, useState } from 'react'
import { serializePost, photoSrc } from '../lib/posts.js'
import { savePost, deletePost, photoName, rawUrl } from '../lib/github.js'

const live = { rawUrl }

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'note'

// Phone photos are huge; shrink to max 1600px JPEG so the site stays fast.
async function shrink(file) {
  if (file.type === 'image/gif') return { blob: file, ext: 'gif' }
  try {
    const bmp = await createImageBitmap(file)
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bmp.width * scale)
    canvas.height = Math.round(bmp.height * scale)
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
    if (blob) return { blob, ext: 'jpg' }
  } catch {
    /* browser can't decode it (e.g. HEIC outside Safari) — fall through */
  }
  const ext = (file.name.split('.').pop() || '').toLowerCase()
  if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) return { blob: file, ext }
  throw new Error(`Can't read “${file.name}”. Try saving it as JPG or PNG first.`)
}

export function DeletePost({ token, hobby, post, onDone }) {
  const [busy, setBusy] = useState(false)
  return (
    <button
      type="button"
      className="btn btn--small btn--ghost"
      disabled={busy}
      onClick={async () => {
        if (!window.confirm(`Delete “${post.title || 'this post'}” and its photos?`)) return
        setBusy(true)
        try {
          await deletePost(token, hobby, post)
          onDone()
        } catch (e) {
          alert(e.message)
          setBusy(false)
        }
      }}
    >
      {busy ? 'Deleting…' : '🗑 Delete'}
    </button>
  )
}

// photos in state: existing ones are strings ("/hobbies/<id>/x.jpg"); new ones are
// { path, blob, preview } and only get uploaded when you press Publish.
export default function HobbyEditor({ token, hobby, post, existingSlugs, onDone, onSaved }) {
  const [title, setTitle] = useState(post?.title ?? '')
  const [date, setDate] = useState(post?.date || today())
  const [body, setBody] = useState(post?.body ?? '')
  const [photos, setPhotos] = useState(post?.photos ?? [])
  const [preparing, setPreparing] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef(null)
  const latest = useRef(photos)
  latest.current = photos

  // free the preview images when the editor closes
  useEffect(() => () => latest.current.forEach((p) => typeof p !== 'string' && URL.revokeObjectURL(p.preview)), [])

  async function addFiles(list) {
    setError('')
    const files = [...list].filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name))
    setPreparing((n) => n + files.length)
    for (const f of files) {
      try {
        const { blob, ext } = await shrink(f)
        setPhotos((p) => [...p, { path: `/hobbies/${hobby}/${photoName(ext)}`, blob, preview: URL.createObjectURL(blob) }])
      } catch (e) {
        setError(e.message)
      }
      setPreparing((n) => n - 1)
    }
  }

  function removePhoto(i) {
    setPhotos((p) => {
      const gone = p[i]
      if (typeof gone !== 'string') URL.revokeObjectURL(gone.preview)
      return p.filter((_, j) => j !== i)
    })
  }

  function move(i, dir) {
    setPhotos((p) => {
      const n = [...p]
      const j = i + dir
      if (j < 0 || j >= n.length) return p
      ;[n[i], n[j]] = [n[j], n[i]]
      return n
    })
  }

  async function save(e) {
    e.preventDefault()
    if (!title.trim() && !body.trim() && !photos.length) return setError('Nothing to save yet')
    setSaving(true)
    setError('')
    try {
      let slug = post?.slug
      if (!slug) {
        const base = `${date}-${slugify(title)}`
        slug = base
        for (let i = 2; existingSlugs.includes(slug); i++) slug = `${base}-${i}`
      }
      const paths = photos.map((p) => (typeof p === 'string' ? p : p.path))
      const added = photos.filter((p) => typeof p !== 'string')
      const removed = (post?.photos ?? []).filter((p) => !paths.includes(p) && p.startsWith(`/hobbies/${hobby}/`))
      await savePost(token, hobby, slug, serializePost({ title, date, photos: paths, body }), added, removed, !post)
      onSaved()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <form className="editor" onSubmit={save}>
      <p className="editor__badge mono">✏️ {post ? 'editing post' : 'new post'} · only you see this</p>

      <label className="editor__field">
        <span className="mono">title</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. My first sourdough loaf" />
      </label>

      <label className="editor__field editor__field--date">
        <span className="mono">date</span>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>

      <label className="editor__field">
        <span className="mono">write something</span>
        <textarea
          rows={7}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={'What happened, what you learned, how it felt…\n\n**bold**  *italic*  [link](https://…)\n- list item\n## small heading'}
        />
      </label>

      <div
        className="editor__drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          addFiles(e.dataTransfer.files)
        }}
      >
        <button type="button" className="btn btn--small" onClick={() => fileInput.current.click()}>
          📷 Add photos
        </button>
        <span className="mono muted">or drag them here</span>
        <input ref={fileInput} type="file" accept="image/*,.heic,.heif" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
      </div>

      {(photos.length > 0 || preparing > 0) && (
        <ul className="editor__thumbs">
          {photos.map((p, i) => (
            <li key={typeof p === 'string' ? p : p.path}>
              <img src={typeof p === 'string' ? photoSrc(p, live) : p.preview} alt="" />
              <div className="editor__thumb-tools">
                <button type="button" onClick={() => move(i, -1)} aria-label="Move left" disabled={i === 0}>←</button>
                <button type="button" onClick={() => removePhoto(i)} aria-label="Remove photo">✕</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move right" disabled={i === photos.length - 1}>→</button>
              </div>
            </li>
          ))}
          {Array.from({ length: preparing }, (_, i) => (
            <li key={`up${i}`} className="editor__thumb-loading mono">preparing…</li>
          ))}
        </ul>
      )}

      {error && <p className="editor__error">⚠️ {error}</p>}

      <div className="btn-row">
        <button type="submit" className="btn btn--primary btn--small" disabled={saving || preparing > 0}>
          {saving ? 'Publishing…' : post ? 'Save changes' : '🌱 Publish post'}
        </button>
        <button type="button" className="btn btn--small btn--ghost" onClick={onDone} disabled={saving}>Cancel</button>
      </div>
    </form>
  )
}
