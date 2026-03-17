import { useState, useEffect, useRef, useCallback } from 'react'
import './FocusMode.css'

// Play one chime burst on the provided (already-unlocked) AudioContext
function playChime(ctx) {
  if (!ctx || ctx.state === 'closed') return
  if (ctx.state === 'suspended') ctx.resume()

  const now = ctx.currentTime
  // Ascending arpeggio: C5 → E5 → G5 → C6, then descend G5 → E5
  const notes = [
    { freq: 523.25, t: 0.00 },
    { freq: 659.25, t: 0.22 },
    { freq: 783.99, t: 0.44 },
    { freq: 1046.5, t: 0.66 },
    { freq: 783.99, t: 1.00 },
    { freq: 659.25, t: 1.20 },
  ]

  notes.forEach(({ freq, t }) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    // Slight chorus: add a detuned copy
    const osc2 = ctx.createOscillator()
    const gain2 = ctx.createGain()

    osc.connect(gain); gain.connect(ctx.destination)
    osc2.connect(gain2); gain2.connect(ctx.destination)

    osc.type = 'sine'
    osc.frequency.value = freq
    osc2.type = 'triangle'
    osc2.frequency.value = freq * 2  // octave above, low volume for shimmer

    const attack = 0.04
    const decay = 0.55

    gain.gain.setValueAtTime(0, now + t)
    gain.gain.linearRampToValueAtTime(0.45, now + t + attack)
    gain.gain.exponentialRampToValueAtTime(0.001, now + t + decay)

    gain2.gain.setValueAtTime(0, now + t)
    gain2.gain.linearRampToValueAtTime(0.08, now + t + attack)
    gain2.gain.exponentialRampToValueAtTime(0.001, now + t + decay * 0.6)

    osc.start(now + t); osc.stop(now + t + decay + 0.05)
    osc2.start(now + t); osc2.stop(now + t + decay * 0.6 + 0.05)
  })
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function FocusMode({
  totalMinutes, label, accentColor,
  gradientFrom, gradientTo,
  onComplete, onExit, isBreak,
  audioCtxRef,
}) {
  const totalSeconds = totalMinutes * 60
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false)
  const tickRef = useRef(null)
  const alarmRef = useRef(null)
  const firedRef = useRef(false)

  // ── Countdown ──────────────────────────────────────
  const tick = useCallback(() => {
    setSecondsLeft(prev => {
      if (prev <= 1) { clearInterval(tickRef.current); return 0 }
      return prev - 1
    })
  }, [])

  useEffect(() => {
    if (!paused && !done) {
      tickRef.current = setInterval(tick, 1000)
    }
    return () => clearInterval(tickRef.current)
  }, [paused, done, tick])

  // ── Fire alarm when timer hits zero ────────────────
  useEffect(() => {
    if (secondsLeft !== 0 || firedRef.current) return
    firedRef.current = true
    setDone(true)

    const ctx = audioCtxRef?.current
    if (ctx) {
      // Play immediately, then loop every 5 s
      playChime(ctx)
      alarmRef.current = setInterval(() => playChime(ctx), 5000)
    }
  }, [secondsLeft, audioCtxRef])

  // ── Stop alarm on unmount ──────────────────────────
  useEffect(() => {
    return () => clearInterval(alarmRef.current)
  }, [])

  // ── User clicks "Start Break" ──────────────────────
  const handleComplete = () => {
    clearInterval(alarmRef.current)
    onComplete()
  }

  // ── Exit (also stop alarm) ─────────────────────────
  const handleExit = () => {
    clearInterval(alarmRef.current)
    onExit()
  }

  const progress = 1 - secondsLeft / totalSeconds
  const circumference = 2 * Math.PI * 120
  const strokeDash = circumference * (1 - progress)
  const urgency = secondsLeft <= 60 && !done

  return (
    <div className={`focus-overlay ${done ? 'focus-done' : ''}`}>
      <div
        className="focus-glow"
        style={{ background: `radial-gradient(circle at 50% 50%, ${gradientFrom}33 0%, transparent 65%)` }}
      />

      <button className="focus-exit-btn" onClick={handleExit} title="Exit session">✕</button>

      <div className="focus-content">
        <div className="focus-label" style={{ color: accentColor }}>
          {isBreak ? '☕' : '🔒'} {label}
        </div>

        <div className={`focus-ring-wrapper ${urgency ? 'ring-urgent' : ''}`}>
          <svg className="focus-ring" viewBox="0 0 280 280" width="280" height="280">
            <defs>
              <linearGradient id={`ringGrad-${isBreak ? 'b' : 's'}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={gradientFrom} />
                <stop offset="100%" stopColor={gradientTo} />
              </linearGradient>
            </defs>
            <circle cx="140" cy="140" r="120" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
            <circle
              cx="140" cy="140" r="120"
              fill="none"
              stroke={`url(#ringGrad-${isBreak ? 'b' : 's'})`}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDash}
              transform="rotate(-90 140 140)"
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>

          <div className="focus-time-inner">
            {done ? (
              <div className="focus-done-check">✓</div>
            ) : (
              <>
                <div className={`focus-countdown ${urgency ? 'time-urgent' : ''}`}>
                  {formatTime(secondsLeft)}
                </div>
                <div className="focus-progress-label">
                  {Math.round(progress * 100)}% complete
                </div>
              </>
            )}
          </div>
        </div>

        <div className="focus-status">
          {done
            ? (isBreak ? 'Break complete! Well rested?' : 'Session complete! Great work 🎉')
            : paused
            ? 'Paused — tap to resume'
            : isBreak
            ? 'Recharge your brain. Step away.'
            : 'Screen locked for deep focus.'}
        </div>

        {done ? (
          <div className="focus-controls">
            <button
              className="focus-continue-btn"
              style={{ '--gf': gradientFrom, '--gt': gradientTo }}
              onClick={handleComplete}
            >
              {isBreak ? '🔒  Start Focus Session' : '☕  Start Break'}
            </button>
          </div>
        ) : (
          <div className="focus-controls">
            <button
              className="focus-pause-btn"
              onClick={() => setPaused(p => !p)}
            >
              {paused ? '▶  Resume' : '⏸  Pause'}
            </button>
          </div>
        )}

        <div className="focus-segments">
          {Array.from({ length: Math.ceil(totalMinutes / 15) }).map((_, i) => {
            const segProgress = Math.min(1, Math.max(0, progress * (totalMinutes / 15) - i))
            return (
              <div key={i} className="segment-bar">
                <div
                  className="segment-fill"
                  style={{
                    width: `${segProgress * 100}%`,
                    background: `linear-gradient(90deg, ${gradientFrom}, ${gradientTo})`,
                  }}
                />
              </div>
            )
          })}
        </div>
        <div className="focus-segments-label">
          {totalMinutes} min session · {Math.ceil(secondsLeft / 60)} min remaining
        </div>
      </div>

      <div className="focus-lock-deco" style={{ color: accentColor }}>
        {isBreak ? '☕' : '🔒'}
      </div>
    </div>
  )
}
