import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Bug, CheckCircle2, CircleHelp, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function BrandPanel() {
  return (
    <aside className="auth-brand-panel">
      <Link className="brand-lockup" to="/login" aria-label="BugTrack home">
        <span className="brand-mark"><Bug size={22} strokeWidth={2.4} /></span>
        <span>bugtrack</span>
      </Link>

      <div className="brand-message">
        <span className="eyebrow"><span className="eyebrow-dot" /> Built for teams that ship</span>
        <h1>Make every issue a step forward.</h1>
        <p>Keep your team aligned, your priorities clear, and your product moving.</p>
      </div>

      <div className="preview-card" aria-label="BugTrack issue preview">
        <div className="preview-header">
          <span className="preview-window-dots"><i /><i /><i /></span>
          <span className="preview-label">SPRINT OVERVIEW</span>
          <span className="preview-menu">•••</span>
        </div>
        <div className="preview-metric-row">
          <div>
            <span className="preview-caption">Issues resolved</span>
            <strong>24 <small>this week</small></strong>
          </div>
          <span className="preview-trend">↗ 18%</span>
        </div>
        <div className="preview-progress"><span /></div>
        <div className="preview-issues">
          <div className="preview-issue">
            <span className="issue-dot issue-dot-purple" />
            <span>Fix keyboard navigation</span>
            <span className="issue-tag">UI</span>
          </div>
          <div className="preview-issue">
            <span className="issue-dot issue-dot-orange" />
            <span>Improve API response time</span>
            <span className="issue-tag">API</span>
          </div>
          <div className="preview-issue">
            <span className="issue-dot issue-dot-green" />
            <span>Update account settings</span>
            <span className="issue-tag">Done</span>
          </div>
        </div>
      </div>

      <div className="brand-footer">
        <span><CheckCircle2 size={15} /> Clear ownership</span>
        <span><LayoutDashboard size={15} /> One shared view</span>
        <span><CircleHelp size={15} /> Less noise</span>
      </div>
    </aside>
  )
}

function SignedInPanel({ user, logout }) {
  return (
    <div className="auth-success-panel">
      <span className="success-icon"><CheckCircle2 size={26} /></span>
      <span className="eyebrow">YOU’RE SIGNED IN</span>
      <h2>Welcome to BugTrack{user.name ? `, ${user.name}` : ''}.</h2>
      <p>Your account is ready. You can continue once your workspace dashboard is available.</p>
      <button className="text-button" type="button" onClick={logout}>Sign out</button>
    </div>
  )
}

function LoginPage() {
  const navigate = useNavigate()
  const { user, loading: authLoading, error: authError, login, logout } = useAuth()
  const [values, setValues] = useState({ email: '', password: '' })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateField = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting || authLoading) return

    const email = values.email.trim()
    const password = values.password

    if (!email || !password) {
      setFormError('Enter your email and password to continue.')
      return
    }

    if (!EMAIL_PATTERN.test(email)) {
      setFormError('Enter a valid email address.')
      return
    }

    setSubmitting(true)
    setFormError('')
    try {
      const authenticatedUser = await login({ email, password })
      if (authenticatedUser) {
        navigate('/dashboard', { replace: true })
      }
    } catch (error) {
      setFormError(
        error.response?.data?.message || 'We could not sign you in. Check your details and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const displayedError = formError || (!user ? authError : '')

  return (
    <main className="auth-layout">
      <BrandPanel />
      <section className="auth-main">
        <div className="auth-mobile-brand">
          <Link className="brand-lockup" to="/login">
            <span className="brand-mark"><Bug size={21} strokeWidth={2.4} /></span>
            <span>bugtrack</span>
          </Link>
        </div>
        <div className="auth-content">
          {authLoading && !user ? (
            <div className="auth-loading" role="status">Restoring your session…</div>
          ) : user ? (
            <SignedInPanel user={user} logout={logout} />
          ) : (
            <>
              <div className="auth-heading">
                <span className="eyebrow">WELCOME BACK</span>
                <h2>Sign in to your workspace</h2>
                <p>Pick up right where your team left off.</p>
              </div>

              {displayedError && (
                <div className="form-message form-message-error" role="alert">{displayedError}</div>
              )}

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <label htmlFor="login-email">Work email</label>
                <input
                  autoComplete="email"
                  id="login-email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  value={values.email}
                  onChange={updateField}
                  aria-invalid={Boolean(displayedError)}
                />

                <div className="field-label-row">
                  <label htmlFor="login-password">Password</label>
                  <span className="field-hint">At least 6 characters</span>
                </div>
                <input
                  autoComplete="current-password"
                  id="login-password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={updateField}
                  aria-invalid={Boolean(displayedError)}
                />

                <button className="submit-button" type="submit" disabled={submitting || authLoading}>
                  {submitting ? 'Signing in…' : 'Sign in'}
                  {!submitting && <ArrowRight size={17} />}
                </button>
              </form>

              <p className="auth-switch">
                New to BugTrack? <Link to="/register">Create an account</Link>
              </p>
              <p className="auth-privacy">Your work stays organized and your account stays yours.</p>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

export default LoginPage
