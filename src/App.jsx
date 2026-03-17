import { useState, useEffect, useRef } from 'react'
import SetupMode from './components/SetupMode'
import FocusMode from './components/FocusMode'
import SessionHistory from './components/SessionHistory'
import './App.css'

const MODES = {
  SETUP: 'setup',
  FOCUS: 'focus',
  BREAK: 'break',
  BREAK_DONE: 'break_done',
}

function App() {
  const [mode, setMode] = useState(MODES.SETUP)
  const [studyMinutes, setStudyMinutes] = useState(90)
  const [breakMinutes, setBreakMinutes] = useState(15)
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('pomodoroSessions')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem('pomodoroSessions', JSON.stringify(sessions))
  }, [sessions])

  const audioCtxRef = useRef(null)

  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume()
    }
    return audioCtxRef.current
  }

  const startFocus = () => {
    getAudioCtx() // unlock during user gesture
    setMode(MODES.FOCUS)
  }

  const startAnother = () => {
    getAudioCtx()
    setMode(MODES.FOCUS)
  }

  const onStudyComplete = () => {
    const session = {
      id: Date.now(),
      date: new Date().toISOString(),
      duration: studyMinutes,
    }
    setSessions(prev => [session, ...prev])
    setMode(MODES.BREAK)
  }

  const onBreakComplete = () => setMode(MODES.BREAK_DONE)
  const goToSetup = () => setMode(MODES.SETUP)

  const todaySessions = sessions.filter(s => {
    const today = new Date()
    const sessionDate = new Date(s.date)
    return sessionDate.toDateString() === today.toDateString()
  })

  const isFocusActive = mode === MODES.FOCUS || mode === MODES.BREAK

  return (
    <div className={`app ${isFocusActive ? 'focus-active' : ''}`}>
      {!isFocusActive && (
        <>
          <div className="bg-orb bg-orb-1" />
          <div className="bg-orb bg-orb-2" />
          <div className="bg-orb bg-orb-3" />
        </>
      )}

      {mode === MODES.SETUP && (
        <div className="setup-wrapper">
          <SetupMode
            studyMinutes={studyMinutes}
            breakMinutes={breakMinutes}
            onStudyChange={setStudyMinutes}
            onBreakChange={setBreakMinutes}
            onStart={startFocus}
            todayCount={todaySessions.length}
          />
          <SessionHistory
            sessions={sessions}
            onClear={() => setSessions([])}
            onDelete={id => setSessions(prev => prev.filter(s => s.id !== id))}
          />
          <footer className="app-footer">
            <span>© 2026 stadjakobCC</span>
            <a
              href="https://github.com/stadjakobCC"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-github"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              stadjakobCC
            </a>
          </footer>
        </div>
      )}

      {mode === MODES.FOCUS && (
        <FocusMode
          totalMinutes={studyMinutes}
          label="DEEP FOCUS"
          accentColor="#6c63ff"
          gradientFrom="#6c63ff"
          gradientTo="#a855f7"
          onComplete={onStudyComplete}
          onExit={goToSetup}
          isBreak={false}
          audioCtxRef={audioCtxRef}
        />
      )}

      {mode === MODES.BREAK && (
        <FocusMode
          totalMinutes={breakMinutes}
          label="BREAK TIME"
          accentColor="#00c9a7"
          gradientFrom="#00c9a7"
          gradientTo="#0ea5e9"
          onComplete={onBreakComplete}
          onExit={goToSetup}
          isBreak={true}
          audioCtxRef={audioCtxRef}
        />
      )}

      {mode === MODES.BREAK_DONE && (
        <div className="break-done-overlay">
          <div className="break-done-card">
            <div className="break-done-icon">🎉</div>
            <h2>Break's Over!</h2>
            <p>You crushed a full session.<br />Ready to lock in again?</p>
            <div className="break-done-badge">
              <span className="badge-dot" />
              {todaySessions.length} session{todaySessions.length !== 1 ? 's' : ''} completed today
            </div>
            <div className="break-done-actions">
              <button className="btn-primary" onClick={startAnother}>
                <span>🔒</span> Start Another Session
              </button>
              <button className="btn-ghost" onClick={goToSetup}>Back to Setup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
