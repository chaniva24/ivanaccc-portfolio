import { Suspense, lazy, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams } from 'react-router-dom'
import { profile } from '../data/profile.js'
import { postsFor, formatDate } from '../lib/posts.js'
import Markdown from '../components/Markdown.jsx'
import NotFound from './NotFound.jsx'
import '../styles/hobby.css'

// The editor only exists in `npm run dev`; in the built site this whole branch is removed.
const DEV = import.meta.env.DEV
const HobbyEditor = DEV ? lazy(() => import('../components/HobbyEditor.jsx')) : null
const DeletePost = DEV ? lazy(() => import('../components/HobbyEditor.jsx').then((m) => ({ default: m.DeletePost }))) : null

function Lightbox({ photos, index, onClose, onMove }) {
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onMove(1)
      if (e.key === 'ArrowLeft') onMove(-1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose, onMove])

  return createPortal(
    <div className="lightbox" role="dialog" aria-label="Photo viewer" onClick={onClose}>
      <img src={photos[index]} alt="" onClick={(e) => e.stopPropagation()} />
      {photos.length > 1 && (
        <>
          <button className="lightbox__nav lightbox__nav--prev" onClick={(e) => { e.stopPropagation(); onMove(-1) }} aria-label="Previous photo">←</button>
          <button className="lightbox__nav lightbox__nav--next" onClick={(e) => { e.stopPropagation(); onMove(1) }} aria-label="Next photo">→</button>
        </>
      )}
      <button className="lightbox__close btn btn--small" onClick={onClose}>✕ Close</button>
      <span className="lightbox__count mono">{index + 1} / {photos.length}</span>
    </div>,
    document.body,
  )
}

function Post({ post, hobbyId, onEdit, onOpen }) {
  return (
    <article className="post">
      <p className="post__date mono">{formatDate(post.date)}</p>
      {post.title && <h3 className="post__title">{post.title}</h3>}
      {post.photos.length > 0 && (
        <div className={`post__photos post__photos--${Math.min(post.photos.length, 3)}`}>
          {post.photos.map((src, i) => (
            <button key={src} className="post__photo" onClick={() => onOpen(post.photos, i)} aria-label={`Open photo ${i + 1}`}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {post.body && <Markdown text={post.body} />}
      {DEV && (
        <div className="post__tools">
          <button type="button" className="btn btn--small" onClick={onEdit}>✏️ Edit</button>
          <Suspense fallback={null}><DeletePost hobby={hobbyId} post={post} /></Suspense>
        </div>
      )}
    </article>
  )
}

export default function Hobby() {
  const { id } = useParams()
  const idx = profile.hobbies.findIndex((h) => h.id === id)
  const [editing, setEditing] = useState(null) // null | 'new' | post slug
  const [viewer, setViewer] = useState(null) // { photos, index }

  useEffect(() => setEditing(null), [id])
  if (idx === -1) return <NotFound />

  const hobby = profile.hobbies[idx]
  const posts = postsFor(id)
  const prev = profile.hobbies[(idx - 1 + profile.hobbies.length) % profile.hobbies.length]
  const next = profile.hobbies[(idx + 1) % profile.hobbies.length]
  const done = () => setEditing(null)

  return (
    <article className="container hobby-page">
      <Link to="/about" className="back-link mono">← back to about me</Link>

      <header className="hobby-hero" style={{ '--c': hobby.color }}>
        <span className="hobby-hero__icon" aria-hidden="true">{hobby.icon}</span>
        <div>
          <p className="mono hobby-hero__kicker">side quest · {posts.length} {posts.length === 1 ? 'entry' : 'entries'}</p>
          <h1 className="hobby-hero__title">{hobby.title}</h1>
          <p className="hobby-hero__note">{hobby.note}</p>
        </div>
      </header>

      {DEV && editing === null && (
        <button type="button" className="btn btn--primary new-post" onClick={() => setEditing('new')}>
          ✏️ New post
        </button>
      )}
      {DEV && editing === 'new' && (
        <Suspense fallback={<p className="mono muted">opening editor…</p>}>
          <HobbyEditor hobby={id} onDone={done} />
        </Suspense>
      )}

      {posts.length === 0 && editing !== 'new' && (
        <div className="hobby-empty">
          <span aria-hidden="true">🌱</span>
          <p>Nothing planted here yet{DEV ? ' — write your first post above.' : '. Check back soon!'}</p>
        </div>
      )}

      <div className="posts">
        {posts.map((p) =>
          DEV && editing === p.slug ? (
            <Suspense key={p.slug} fallback={null}>
              <HobbyEditor hobby={id} post={p} onDone={done} />
            </Suspense>
          ) : (
            <Post key={p.slug} post={p} hobbyId={id} onEdit={() => setEditing(p.slug)} onOpen={(photos, index) => setViewer({ photos, index })} />
          ),
        )}
      </div>

      <nav className="hobby-nav">
        <Link to={`/about/hobbies/${prev.id}`} className="btn btn--small">← {prev.icon} {prev.title}</Link>
        <Link to={`/about/hobbies/${next.id}`} className="btn btn--small">{next.icon} {next.title} →</Link>
      </nav>

      {viewer && (
        <Lightbox
          photos={viewer.photos}
          index={viewer.index}
          onClose={() => setViewer(null)}
          onMove={(d) => setViewer((v) => ({ ...v, index: (v.index + d + v.photos.length) % v.photos.length }))}
        />
      )}
    </article>
  )
}
