// Hidden page (not in the nav): /login. Paste a GitHub token once per device to unlock posting.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getToken, signIn, signOut, REPO } from '../lib/github.js'
import '../styles/hobby.css'

export default function Login() {
  const [token, setToken] = useState('')
  const [signedIn, setSignedIn] = useState(() => !!getToken())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(token)
      setSignedIn(true)
      setToken('')
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  return (
    <section className="container login">
      <Link to="/about" className="back-link mono">← back to about me</Link>
      <p className="mono">garden shed · owner only</p>
      <h1 className="page-title">Sign in to post 🔑</h1>

      {signedIn ? (
        <>
          <p>You’re signed in on this device. Open any hobby page and you’ll see <b>✏️ New post</b>.</p>
          <div className="btn-row">
            <Link to="/about" className="btn btn--primary btn--small">Go to my hobbies</Link>
            <button type="button" className="btn btn--small btn--ghost" onClick={() => { signOut(); setSignedIn(false) }}>
              Sign out
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={submit} className="login">
          <ol>
            <li>
              Open{' '}
              <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">
                GitHub → new fine-grained token
              </a>
            </li>
            <li>Repository access: <b>Only select repositories</b> → <b>{REPO}</b></li>
            <li>Permissions → Repository → <b>Contents: Read and write</b></li>
            <li>Generate, copy it and paste it here</li>
          </ol>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="github_pat_…"
            autoComplete="off"
            required
          />
          {error && <p className="editor__error">⚠️ {error}</p>}
          <button type="submit" className="btn btn--primary btn--small" disabled={busy}>
            {busy ? 'Checking…' : 'Sign in'}
          </button>
          <p className="mono muted">The token stays in this browser only. Never share it.</p>
        </form>
      )}
    </section>
  )
}
