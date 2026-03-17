import './SessionHistory.css'

function formatDate(isoString) {
  const date = new Date(isoString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  if (date.toDateString() === today.toDateString()) return `Today, ${timeStr}`
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday, ${timeStr}`
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) + `, ${timeStr}`
}

function groupByDay(sessions) {
  const groups = {}
  sessions.forEach(s => {
    const key = new Date(s.date).toDateString()
    if (!groups[key]) groups[key] = []
    groups[key].push(s)
  })
  return Object.entries(groups).map(([key, items]) => ({ key, items }))
}

function getStreakCount(sessions) {
  const days = [...new Set(sessions.map(s => new Date(s.date).toDateString()))]
  if (days.length === 0) return 0
  let streak = 1
  const today = new Date()
  const sorted = days.sort((a, b) => new Date(b) - new Date(a))
  if (new Date(sorted[0]).toDateString() !== today.toDateString()) return 0
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1])
    const curr = new Date(sorted[i])
    const diff = (prev - curr) / (1000 * 60 * 60 * 24)
    if (Math.round(diff) === 1) streak++
    else break
  }
  return streak
}

export default function SessionHistory({ sessions, onClear, onDelete }) {
  if (sessions.length === 0) {
    return (
      <div className="history-empty">
        <div className="history-empty-icon">📊</div>
        <p>No sessions yet. Start your first focus block!</p>
      </div>
    )
  }

  const groups = groupByDay(sessions)
  const totalMinutes = sessions.reduce((sum, s) => sum + s.duration, 0)
  const todayCount = sessions.filter(s =>
    new Date(s.date).toDateString() === new Date().toDateString()
  ).length
  const streak = getStreakCount(sessions)

  return (
    <div className="history-section">
      <div className="history-header">
        <div className="history-title-row">
          <h3 className="history-title">Session History</h3>
          <button className="history-clear-btn" onClick={onClear} title="Clear all history">
            Clear
          </button>
        </div>

        {/* Stats row */}
        <div className="history-stats">
          <div className="stat-card">
            <span className="stat-icon">🔥</span>
            <div>
              <div className="stat-value">{streak}</div>
              <div className="stat-label">day streak</div>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">✅</span>
            <div>
              <div className="stat-value">{todayCount}</div>
              <div className="stat-label">today</div>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">⏱</span>
            <div>
              <div className="stat-value">{Math.round(totalMinutes / 60)}h</div>
              <div className="stat-label">total focus</div>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">📚</span>
            <div>
              <div className="stat-value">{sessions.length}</div>
              <div className="stat-label">sessions</div>
            </div>
          </div>
        </div>
      </div>

      <div className="history-list">
        {groups.map(group => (
          <div key={group.key} className="history-group">
            <div className="history-day-label">
              {new Date(group.key).toDateString() === new Date().toDateString()
                ? 'Today'
                : new Date(group.key).toDateString() === new Date(Date.now() - 86400000).toDateString()
                ? 'Yesterday'
                : new Date(group.key).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
              <span className="day-session-count">{group.items.length} session{group.items.length !== 1 ? 's' : ''}</span>
            </div>
            {group.items.map((session, i) => (
              <div key={session.id} className="history-item" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="history-item-icon">🔒</div>
                <div className="history-item-info">
                  <div className="history-item-title">Focus Block #{group.items.length - i}</div>
                  <div className="history-item-time">{formatDate(session.date)}</div>
                </div>
                <div className="history-item-badge">
                  {session.duration} min
                </div>
                <button
                  className="history-delete-btn"
                  onClick={() => onDelete(session.id)}
                  title="Delete session"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
