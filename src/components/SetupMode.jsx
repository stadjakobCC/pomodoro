import './SetupMode.css'

const PRESETS = [
  { label: '25 min', value: 25 },
  { label: '50 min', value: 50 },
  { label: '90 min', value: 90 },
]

const BREAK_PRESETS = [
  { label: '5 min', value: 5 },
  { label: '10 min', value: 10 },
  { label: '15 min', value: 15 },
  { label: '20 min', value: 20 },
]

export default function SetupMode({
  studyMinutes, breakMinutes,
  onStudyChange, onBreakChange,
  onStart, todayCount
}) {
  return (
    <div className="setup-page">
      {/* Header */}
      <div className="setup-header">
        <div className="setup-logo">🔒</div>
        <h1 className="setup-title">Focus<span>Lock</span></h1>
        <p className="setup-subtitle">Lock in. Get it done.</p>
        {todayCount > 0 && (
          <div className="today-badge">
            🔥 {todayCount} session{todayCount !== 1 ? 's' : ''} completed today
          </div>
        )}
      </div>

      {/* Timer Config Card */}
      <div className="config-card">
        <div className="config-row">
          <div className="config-group">
            <label className="config-label">
              <span className="label-icon">📚</span>
              Study Duration
            </label>
            <div className="preset-pills">
              {PRESETS.map(p => (
                <button
                  key={p.value}
                  className={`pill ${studyMinutes === p.value ? 'active' : ''}`}
                  onClick={() => onStudyChange(p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="custom-input-row">
              <input
                type="number"
                className="custom-input"
                value={studyMinutes}
                min={1}
                max={180}
                onChange={e => onStudyChange(Math.max(1, Math.min(180, Number(e.target.value))))}
              />
              <span className="input-unit">min</span>
            </div>
          </div>

          <div className="config-divider" />

          <div className="config-group">
            <label className="config-label">
              <span className="label-icon">☕</span>
              Break Duration
            </label>
            <div className="preset-pills">
              {BREAK_PRESETS.map(p => (
                <button
                  key={p.value}
                  className={`pill ${breakMinutes === p.value ? 'active' : ''}`}
                  onClick={() => onBreakChange(p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="custom-input-row">
              <input
                type="number"
                className="custom-input"
                value={breakMinutes}
                min={1}
                max={60}
                onChange={e => onBreakChange(Math.max(1, Math.min(60, Number(e.target.value))))}
              />
              <span className="input-unit">min</span>
            </div>
          </div>
        </div>

        <button className="start-btn" onClick={onStart}>
          <span className="start-btn-icon">🔒</span>
          <span>Start Focus Session</span>
          <span className="start-btn-meta">{studyMinutes} min</span>
        </button>
      </div>

      {/* Why 90 min section */}
      <div className="science-card">
        <div className="science-header">
          <span className="science-icon">🧠</span>
          <h3>Why 90-Minute Sessions Work</h3>
        </div>
        <div className="science-grid">
          <div className="science-item">
            <span className="science-item-icon">⚡</span>
            <div>
              <strong>Ultradian Rhythms</strong>
              <p>Your brain naturally cycles through 90-minute focus-and-rest periods. Working with this rhythm instead of against it maximizes cognitive output.</p>
            </div>
          </div>
          <div className="science-item">
            <span className="science-item-icon">🎯</span>
            <div>
              <strong>Deep Work State</strong>
              <p>It takes ~25 minutes to reach deep focus. A 90-min block gives you real time in flow state — where learning and creative breakthroughs happen.</p>
            </div>
          </div>
          <div className="science-item">
            <span className="science-item-icon">💪</span>
            <div>
              <strong>Elite Performance</strong>
              <p>From athletes to musicians to top students — research shows 3-4 focused 90-min blocks per day is the formula for exceptional skill development.</p>
            </div>
          </div>
          <div className="science-item">
            <span className="science-item-icon">😴</span>
            <div>
              <strong>Recovery Matters</strong>
              <p>Skipping breaks degrades performance exponentially. A proper rest lets your brain consolidate what you learned and recharge for the next block.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
