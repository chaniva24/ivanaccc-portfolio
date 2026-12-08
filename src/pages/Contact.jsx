import { useState } from 'react'
import { profile } from '../data/profile.js'
import PageHeader from '../components/PageHeader.jsx'
import Logo from '../components/Logo.jsx'
import { Sparkle } from '../components/Decor.jsx'
import '../styles/contact.css'

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({ name: '', message: '' })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  // No backend needed: opens the visitor's email app with the message pre-filled.
  const send = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Hello from ${form.name || 'your portfolio'}`)
    const body = encodeURIComponent(form.message)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  }

  return (
    <>
      <PageHeader
        index="04"
        label="contact"
        title="Let’s"
        highlight="talk"
        color="var(--sky)"
        subtitle="Internships, graduate roles, collaborations or a friendly hello. My inbox is open."
      />

      <section className="container contact">
        <form className="postcard" onSubmit={send}>
          <div className="postcard__left">
            <label className="mono" htmlFor="msg">write me a note…</label>
            <textarea
              id="msg"
              required
              rows={7}
              placeholder="Hi! I saw your portfolio and…"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
            <label className="mono" htmlFor="name">from</label>
            <input
              id="name"
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="postcard__right">
            <div className="stamp" aria-hidden="true">
              <Logo size={54} initials={profile.initials} />
              <span className="mono">SE · {profile.graduation}</span>
            </div>
            <div className="postcard__address">
              <span>To: {profile.name}</span>
              <span>{profile.email}</span>
              <span>{profile.location}</span>
            </div>
            <button type="submit" className="btn btn--primary">Send postcard ✉</button>
          </div>
        </form>

        <div className="contact__side">
          <button className="email-card" onClick={copy}>
            <span className="mono muted">{copied ? '✓ copied to clipboard' : 'click to copy email'}</span>
            <strong>{profile.email}</strong>
            <Sparkle size={22} className="email-card__spark" />
          </button>
          <ul className="socials">
            {profile.socials.map((s, i) => (
              <li key={s.label}>
                <a
                  href={s.url}
                  target={s.url.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  style={{ '--c': ['var(--lavender)', 'var(--mint)', 'var(--peach)', 'var(--butter)'][i % 4] }}
                >
                  <span>{s.label}</span>
                  <span className="mono muted">{s.handle}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
