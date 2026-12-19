import { Bug, LayoutDashboard, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import '../pages/DashboardPage.css'

function WorkspaceShell({ active, children }) {
  const { user, logout } = useAuth()

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link className="dashboard-brand" to="/dashboard" aria-label="BugTrack dashboard">
          <span className="dashboard-brand-icon"><Bug size={21} strokeWidth={2.5} /></span>
          <span>bugtrack</span>
        </Link>

        <div className="dashboard-nav-label">WORKSPACE</div>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <Link
            className={`dashboard-nav-link${active === 'dashboard' ? ' active' : ''}`}
            to="/dashboard"
            aria-current={active === 'dashboard' ? 'page' : undefined}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </Link>
          <Link
            className={`dashboard-nav-link${active === 'bugs' ? ' active' : ''}`}
            to="/bugs"
            aria-current={active === 'bugs' ? 'page' : undefined}
          >
            <Bug size={18} />
            <span>Bugs</span>
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="sidebar-tip-icon"><Bug size={16} /></span>
            <strong>Stay on top of it</strong>
            <p>Keep issues visible and your team moving forward.</p>
          </div>
          <div className="sidebar-user">
            <span className="user-avatar">{user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}</span>
            <span className="sidebar-user-copy">
              <strong>{user?.name || 'BugTrack user'}</strong>
              <small>{user?.email || ''}</small>
            </span>
            <button className="logout-button" type="button" onClick={logout} aria-label="Log out">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="mobile-brand">
            <span className="dashboard-brand-icon"><Bug size={20} strokeWidth={2.5} /></span>
            <strong>bugtrack</strong>
          </div>
          <nav className="mobile-workspace-nav" aria-label="Main navigation">
            <Link
              className={`dashboard-nav-link${active === 'dashboard' ? ' active' : ''}`}
              to="/dashboard"
              aria-current={active === 'dashboard' ? 'page' : undefined}
            >
              <LayoutDashboard size={16} />
              <span>Overview</span>
            </Link>
            <Link
              className={`dashboard-nav-link${active === 'bugs' ? ' active' : ''}`}
              to="/bugs"
              aria-current={active === 'bugs' ? 'page' : undefined}
            >
              <Bug size={16} />
              <span>Bugs</span>
            </Link>
          </nav>
          <div className="topbar-spacer" />
          <button className="mobile-logout" type="button" onClick={logout}>
            <LogOut size={17} />
            <span>Log out</span>
          </button>
        </header>
        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  )
}

export default WorkspaceShell
