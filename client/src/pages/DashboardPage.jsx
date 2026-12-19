import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  CircleDot,
  Clock3,
  RefreshCw,
} from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext.jsx'
import WorkspaceShell from '../components/WorkspaceShell.jsx'
import './DashboardPage.css'

const STAT_CARDS = [
  { key: 'total', label: 'Total bugs', icon: Bug, color: 'violet' },
  { key: 'open', label: 'Open', icon: CircleDot, color: 'amber' },
  { key: 'progress', label: 'In progress', icon: Clock3, color: 'blue' },
  { key: 'resolved', label: 'Resolved', icon: CheckCircle2, color: 'green' },
]

const getApiError = (error) =>
  error.response?.data?.message || 'We could not load your dashboard. Please try again.'

const formatDate = (dateValue) => {
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

const getBadgeClass = (value) =>
  String(value || 'other').toLowerCase().replace(/\s+/g, '-')

function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [bugs, setBugs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboard = useCallback(async (signal) => {
    const [statsResponse, bugsResponse] = await Promise.all([
      api.get('/bugs/stats', { signal }),
      api.get('/bugs', { signal }),
    ])
    const nextStats = statsResponse.data?.stats
    const nextBugs = bugsResponse.data?.bugs

    if (
      !nextStats ||
      !Number.isFinite(nextStats.total) ||
      !nextStats.byStatus ||
      !Array.isArray(nextBugs)
    ) {
      throw new Error('The server returned an invalid dashboard response.')
    }

    return { stats: nextStats, bugs: nextBugs }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchDashboard(controller.signal)
      .then(({ stats: nextStats, bugs: nextBugs }) => {
        if (controller.signal.aborted) return
        setStats(nextStats)
        setBugs(nextBugs)
      })
      .catch((requestError) => {
        if (controller.signal.aborted || requestError.code === 'ERR_CANCELED') return
        setError(getApiError(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [fetchDashboard])

  const retryDashboard = useCallback(() => {
    setLoading(true)
    setError('')
    fetchDashboard()
      .then(({ stats: nextStats, bugs: nextBugs }) => {
        setStats(nextStats)
        setBugs(nextBugs)
      })
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false))
  }, [fetchDashboard])

  const cards = [
    { ...STAT_CARDS[0], value: stats?.total },
    { ...STAT_CARDS[1], value: stats?.byStatus?.Open },
    { ...STAT_CARDS[2], value: stats?.byStatus?.['In Progress'] },
    { ...STAT_CARDS[3], value: stats?.byStatus?.Resolved },
  ]

  return (
    <WorkspaceShell active="dashboard">
          <section className="dashboard-heading">
            <div>
              <span className="dashboard-eyebrow">YOUR WORKSPACE</span>
              <h1>Good to see you{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1>
              <p>Here’s the latest on the issues your team is tracking.</p>
            </div>
            <div className="heading-date">
              <span>Signed in as</span>
              <strong>{user?.email || 'BugTrack user'}</strong>
            </div>
          </section>

          {error && (
            <section className="dashboard-error" role="alert">
              <AlertCircle size={19} />
              <span>{error}</span>
              <button type="button" onClick={retryDashboard}>
                <RefreshCw size={15} /> Retry
              </button>
            </section>
          )}

          <section className="stats-grid" aria-label="Bug summary">
            {cards.map(({ key, label, icon: Icon, color, value }) => (
              <article className="stat-card" key={key}>
                <div className={`stat-icon stat-icon-${color}`}><Icon size={18} /></div>
                <span className="stat-label">{label}</span>
                {loading ? (
                  <span className="stat-skeleton" aria-label="Loading count" />
                ) : (
                  <strong className="stat-value">{value ?? 0}</strong>
                )}
                <span className="stat-caption">{key === 'total' ? 'In your workspace' : 'Issues currently'}</span>
              </article>
            ))}
          </section>

          <section className="recent-section">
            <div className="recent-heading">
              <div>
                <span className="dashboard-eyebrow">STAY IN THE LOOP</span>
                <h2>Recent bugs</h2>
                <p>Your newest reported and assigned issues.</p>
              </div>
              {!loading && !error && (
                <span className="issue-count">{bugs.length} {bugs.length === 1 ? 'issue' : 'issues'}</span>
              )}
            </div>

            {loading ? (
              <div className="bugs-loading" role="status" aria-label="Loading recent bugs">
                <span /><span /><span /><span />
              </div>
            ) : error ? null : bugs.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon"><Bug size={22} /></span>
                <h3>No bugs to show yet</h3>
                <p>When bugs are reported or assigned to you, they’ll appear here.</p>
              </div>
            ) : (
              <div className="bugs-table-wrap">
                <table className="bugs-table">
                  <thead>
                    <tr>
                      <th scope="col">Issue</th>
                      <th scope="col">Priority</th>
                      <th scope="col">Status</th>
                      <th scope="col">Category</th>
                      <th scope="col">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bugs.map((bug) => (
                      <tr key={bug._id}>
                        <td>
                          <div className="bug-title-cell">
                            <span className="bug-row-icon"><Bug size={15} /></span>
                            <span>
                              <strong>{bug.title}</strong>
                              <small>BUG-{String(bug._id || '').slice(-6).toUpperCase()}</small>
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={`priority-badge priority-${getBadgeClass(bug.priority)}`}>
                            <i /> {bug.priority || 'Medium'}
                          </span>
                        </td>
                        <td><span className={`status-badge status-${getBadgeClass(bug.status)}`}>{bug.status || 'Open'}</span></td>
                        <td><span className="category-value">{bug.category || 'Uncategorized'}</span></td>
                        <td><span className="date-value">{formatDate(bug.createdAt)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="dashboard-footer">BugTrack <span>·</span> Keep every issue moving.</footer>
    </WorkspaceShell>
  )
}

export default DashboardPage
