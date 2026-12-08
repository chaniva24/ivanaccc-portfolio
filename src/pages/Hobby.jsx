import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams } from 'react-router-dom'
import { profile } from '../data/profile.js'
import { postsFor, formatDate, photoSrc } from '../lib/posts.js'
import { getToken, signOut, livePosts, rawUrl } from '../lib/github.js'
import Markdown from '../components/Markdown.jsx'
import NotFound from './NotFound.jsx'
import '../styles/hobby.css'

// The editor is only downloaded when you're signed in (/login). Visitors just read.
const HobbyEditor = lazy(() => import('../components/HobbyEditor.jsx'))
const DeletePost = lazy(() => import('../components/HobbyEditor.jsx').then((m) => ({ default: m.DeletePost })))
const live = { rawUrl }

function Lightbox({ photos, index, token, onClose, onMove }) {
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
      <img src={photoSrc(photos[index], token && live)} alt="" onClick={(e) => e.stopPropagation()} />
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

function Post({ post, hobbyId, token, onEdit, onDeleted, onOpen }) {
  return (
    <article className="post">
      <p className="post__date mono">{formatDate(post.date)}</p>
      {post.title && <h3 className="post__title">{post.title}</h3>}
      {post.photos.length > 0 && (
        <div className={`post__photos post__photos--${Math.min(post.photos.length, 3)}`}>
          {post.photos.map((src, i) => (
            <button key={src} className="post__photo" onClick={() => onOpen(post.photos, i)} aria-label={`Open photo ${i + 1}`}>
              <img src={photoSrc(src, token && live)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {post.body && <Markdown text={post.body} />}
      {token && (
        <div className="post__tools">
          <button type="button" className="btn btn--small" onClick={onEdit}>✏️ Edit</button>
          <Suspense fallback={null}><DeletePost token={token} hobby={hobbyId} post={post} onDone={onDeleted} /></Suspense>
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
  const [token, setToken] = useState(getToken)
  const [fresh, setFresh] = useState(null) // signed in: posts read straight from the repo
  const [notice, setNotice] = useState('')

  const refresh = useCallback(() => {
    if (!token || idx === -1) return () => {}
    let current = true // ignore a slow answer for a hobby you've already left
    livePosts(token, id).then(
      (list) => current && setFresh(list),
      (e) => current && setNotice(`⚠️ ${e.message}`),
    )
    return () => (current = false)
  }, [token, id, idx])

  useEffect(() => {
    setEditing(null)
    setFresh(null)
    setNotice('')
    return refresh()
  }, [refresh])
  if (idx === -1) return <NotFound />

  const hobby = profile.hobbies[idx]
  const posts = fresh ?? postsFor(id)
  const prev = profile.hobbies[(idx - 1 + profile.hobbies.length) % profile.hobbies.length]
  const next = profile.hobbies[(idx + 1) % profile.hobbies.length]
  const done = () => setEditing(null)
  const saved = () => {
    setEditing(null)
    setNotice('🌱 Saved! Visitors will see it in about 1–2 minutes, once GitHub rebuilds the site.')
    refresh()
  }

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

      {token && (
        <p className="mono muted owner-bar">
          signed in · <button type="button" className="link-btn" onClick={() => { signOut(); setToken(''); setFresh(null) }}>sign out</button>
        </p>
      )}
      {notice && <p className="editor__notice">{notice}</p>}
      {token && editing === null && (
        <button type="button" className="btn btn--primary new-post" onClick={() => { setNotice(''); setEditing('new') }}>
          ✏️ New post
        </button>
      )}
      {token && editing === 'new' && (
        <Suspense fallback={<p className="mono muted">opening editor…</p>}>
          <HobbyEditor token={token} hobby={id} existingSlugs={posts.map((p) => p.slug)} onDone={done} onSaved={saved} />
        </Suspense>
      )}

      {posts.length === 0 && editing !== 'new' && (
        <div className="hobby-empty">
          <span aria-hidden="true">🌱</span>
          <p>Nothing planted here yet{token ? ' — write your first post above.' : '. Check back soon!'}</p>
        </div>
      )}

      <div className="posts">
        {posts.map((p) =>
          token && editing === p.slug ? (
            <Suspense key={p.slug} fallback={null}>
              <HobbyEditor token={token} hobby={id} post={p} existingSlugs={posts.map((q) => q.slug)} onDone={done} onSaved={saved} />
            </Suspense>
          ) : (
            <Post key={p.slug} post={p} hobbyId={id} token={token} onEdit={() => { setNotice(''); setEditing(p.slug) }} onDeleted={saved} onOpen={(photos, index) => setViewer({ photos, index })} />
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
          token={token}
          onClose={() => setViewer(null)}
          onMove={(d) => setViewer((v) => ({ ...v, index: (v.index + d + v.photos.length) % v.photos.length }))}
        />
      )}
    </article>
  )
}
