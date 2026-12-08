// Only loaded while `npm run dev` runs (see Hobby.jsx). Saves through the garden-editor Vite plugin.
import { useRef, useState } from 'react'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

async function api(action, payload) {
  const res = await fetch(`/__garden/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-garden': '1' },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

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

export function DeletePost({ hobby, post }) {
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
          await api('delete', { hobby, slug: post.slug, photos: post.photos })
        } catch (e) {
          alert(e.message)
          setBusy(false)
        }
      }}
    >
      🗑 Delete
    </button>
  )
}

export default function HobbyEditor({ hobby, post, onDone }) {
  const [title, setTitle] = useState(post?.title ?? '')
  const [date, setDate] = useState(post?.date || today())
  const [body, setBody] = useState(post?.body ?? '')
  const [photos, setPhotos] = useState(post?.photos ?? [])
  const [uploading, setUploading] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef(null)
  const original = useRef(new Set(post?.photos ?? []))

  async function addFiles(list) {
    setError('')
    const files = [...list].filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name))
    setUploading((n) => n + files.length)
    for (const f of files) {
      try {
        const { blob, ext } = await shrink(f)
        const res = await fetch(`/__garden/upload?hobby=${hobby}&ext=${ext}`, {
          method: 'POST',
          headers: { 'x-garden': '1' },
          body: blob,
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        setPhotos((p) => [...p, data.url])
      } catch (e) {
        setError(e.message)
      }
      setUploading((n) => n - 1)
    }
  }

  function removePhoto(url) {
    setPhotos((p) => p.filter((x) => x !== url))
    // freshly uploaded and not saved anywhere yet → tidy the file away
    if (!original.current.has(url)) api('unlink', { hobby, photo: url }).catch(() => {})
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
    setSaving(true)
    setError('')
    try {
      await api('save', { hobby, slug: post?.slug, title, date, body, photos })
      // photos removed from an existing post get deleted once the post is saved
      for (const url of original.current) if (!photos.includes(url)) api('unlink', { hobby, photo: url }).catch(() => {})
      onDone()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  function cancel() {
    for (const url of photos) if (!original.current.has(url)) api('unlink', { hobby, photo: url }).catch(() => {})
    onDone()
  }

  return (
    <form className="editor" onSubmit={save}>
      <p className="editor__badge mono">✏️ {post ? 'editing post' : 'new post'} · only you see this (dev mode)</p>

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

      {(photos.length > 0 || uploading > 0) && (
        <ul className="editor__thumbs">
          {photos.map((url, i) => (
            <li key={url}>
              <img src={url} alt="" />
              <div className="editor__thumb-tools">
                <button type="button" onClick={() => move(i, -1)} aria-label="Move left" disabled={i === 0}>←</button>
                <button type="button" onClick={() => removePhoto(url)} aria-label="Remove photo">✕</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move right" disabled={i === photos.length - 1}>→</button>
              </div>
            </li>
          ))}
          {Array.from({ length: uploading }, (_, i) => (
            <li key={`up${i}`} className="editor__thumb-loading mono">uploading…</li>
          ))}
        </ul>
      )}

      {error && <p className="editor__error">⚠️ {error}</p>}

      <div className="btn-row">
        <button type="submit" className="btn btn--primary btn--small" disabled={saving || uploading > 0}>
          {saving ? 'Saving…' : post ? 'Save changes' : '🌱 Publish post'}
        </button>
        <button type="button" className="btn btn--small btn--ghost" onClick={cancel}>Cancel</button>
      </div>
    </form>
  )
}
