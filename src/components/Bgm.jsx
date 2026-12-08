import { useEffect, useRef, useState } from 'react'

const SRC = `${import.meta.env.BASE_URL}bgm.mp3`
const VOLUME = 0.6
const KEY = 'bgm-muted'

// Background music. Browsers block sound until the visitor interacts with the page,
// so playback starts on the first click, tap or key press, unless they muted it before.
export default function Bgm() {
  const audio = useRef(null)
  const [muted, setMuted] = useState(() => localStorage.getItem(KEY) === '1')
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const a = new Audio(SRC)
    a.loop = true
    a.volume = VOLUME
    a.preload = 'auto'
    a.addEventListener('play', () => setPlaying(true))
    a.addEventListener('pause', () => setPlaying(false))
    audio.current = a
    return () => {
      a.pause()
      audio.current = null
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(KEY, muted ? '1' : '0')
    const a = audio.current
    if (!a) return
    if (muted) {
      a.pause()
      return
    }
    a.play().catch(() => {
      // autoplay blocked: wait for the first interaction
      const start = () => {
        if (localStorage.getItem(KEY) !== '1') audio.current?.play().catch(() => {})
        events.forEach((e) => window.removeEventListener(e, start))
      }
      const events = ['pointerdown', 'keydown', 'touchstart']
      events.forEach((e) => window.addEventListener(e, start, { once: true }))
    })
  }, [muted])

  const on = !muted && playing
  return (
    <button
      className="hud-btn"
      onClick={() => setMuted((m) => !m)}
      aria-pressed={on}
      aria-label={on ? 'Mute music' : 'Play music'}
      title={on ? 'Mute music' : 'Play music'}
    >
      <span aria-hidden="true">{on ? '🔊' : '🔇'}</span>
    </button>
  )
}
