import { useEffect, useRef, useState } from 'react'

const SRC = `${import.meta.env.BASE_URL}bgm.mp3`
const DEFAULT_VOLUME = 0.6
const MUTED_KEY = 'bgm-muted'
const VOLUME_KEY = 'bgm-volume'

function savedVolume() {
  const v = parseFloat(localStorage.getItem(VOLUME_KEY))
  return Number.isFinite(v) && v >= 0 && v <= 1 ? v : DEFAULT_VOLUME
}

// Background music. Browsers block sound until the visitor interacts with the page,
// so playback starts on the first click, tap or key press, unless they muted it before.
export default function Bgm() {
  const audio = useRef(null)
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTED_KEY) === '1')
  const [volume, setVolume] = useState(savedVolume)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const a = new Audio(SRC)
    a.loop = true
    a.volume = savedVolume()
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
    localStorage.setItem(VOLUME_KEY, String(volume))
    if (audio.current) audio.current.volume = volume
  }, [volume])

  useEffect(() => {
    localStorage.setItem(MUTED_KEY, muted ? '1' : '0')
    const a = audio.current
    if (!a) return
    if (muted) {
      a.pause()
      return
    }
    a.play().catch(() => {
      // autoplay blocked: wait for the first interaction
      const events = ['pointerdown', 'keydown', 'touchstart']
      const start = () => {
        if (localStorage.getItem(MUTED_KEY) !== '1') audio.current?.play().catch(() => {})
        events.forEach((e) => window.removeEventListener(e, start))
      }
      events.forEach((e) => window.addEventListener(e, start))
    })
  }, [muted])

  const onVolume = (e) => {
    const v = Number(e.target.value) / 100
    setVolume(v)
    if (v > 0 && muted) setMuted(false)
  }

  const on = !muted && playing && volume > 0
  const pct = Math.round(volume * 100)
  return (
    <div className="hud-btn hud-music">
      <button
        className="hud-music__toggle"
        onClick={() => setMuted((m) => !m)}
        aria-pressed={on}
        aria-label={on ? 'Mute music' : 'Play music'}
        title={on ? 'Mute music' : 'Play music'}
      >
        <span aria-hidden="true">{on ? '🔊' : '🔇'}</span>
      </button>
      <input
        type="range"
        className="hud-music__slider"
        min="0"
        max="100"
        step="1"
        value={pct}
        onChange={onVolume}
        aria-label="Music volume"
        aria-valuetext={`${pct}%`}
        title={`Volume ${pct}%`}
        style={{ '--fill': `${muted ? 0 : pct}%` }}
      />
    </div>
  )
}
