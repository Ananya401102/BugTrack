import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Bug, CheckCircle2, CircleHelp, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function BrandPanel() {
  return (
    <aside className="auth-brand-panel">
      <Link className="brand-lockup" to="/register" aria-label="BugTrack home">
        <span className="brand-mark"><Bug size={22} strokeWidth={2.4} /></span>
        <span>bugtrack</span>
      </Link>

      <div className="brand-message">
        <span className="eyebrow"><span className="eyebrow-dot" /> Better work starts here</span>
        <h1>Turn scattered reports into clear progress.</h1>
        <p>Give every bug a place, an owner, and a path to resolution.</p>
      </div>

      <div className="preview-card register-preview" aria-label="BugTrack team preview">
        <div className="preview-header">
          <span className="preview-window-dots"><i /><i /><i /></span>
          <span className="preview-label">YOUR TEAM, IN SYNC</span>
          <span className="preview-menu">•••</span>
        </div>
        <div className="team-preview-top">
          <div className="team-avatars"><span>J</span><span>M</span><span>A</span><span>+2</span></div>
          <span className="team-active"><i /> 5 active</span>
        </div>
        <div className="team-preview-rule" />
        <div className="preview-metric-grid">
          <div><strong>12</strong><span>Open</span></div>
          <div><strong>08</strong><span>In progress</span></div>
          <div><strong>24</strong><span>Resolved</span></div>
        </div>
        <div className="team-preview-note"><CheckCircle2 size={15} /> Sprint goals are on track</div>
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
      <span className="eyebrow">ACCOUNT CREATED</span>
      <h2>You’re ready to get started{user.name ? `, ${user.name}` : ''}.</h2>
      <p>Your account is ready. You can continue once your workspace dashboard is available.</p>
      <button className="text-button" type="button" onClick={logout}>Sign out</button>
    </div>
  )
}

function RegisterPage() {
  const navigate = useNavigate()
  const { user, loading: authLoading, error: authError, register, logout } = useAuth()
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateField = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting || authLoading) return

    const name = values.name.trim()
    const email = values.email.trim()

    if (!name || !email || !values.password || !values.confirmPassword) {
      setFormError('Complete every field to create your account.')
      return
    }

    if (!EMAIL_PATTERN.test(email)) {
      setFormError('Enter a valid email address.')
      return
    }

    if (values.password.length < 6) {
      setFormError('Your password must be at least 6 characters long.')
      return
    }

    if (values.password !== values.confirmPassword) {
      setFormError('The passwords do not match.')
      return
    }

    setSubmitting(true)
    setFormError('')
    try {
      const authenticatedUser = await register({ name, email, password: values.password })
      if (authenticatedUser) {
        navigate('/dashboard', { replace: true })
      }
    } catch (error) {
      setFormError(
        error.response?.data?.message || 'We could not create your account. Please try again.',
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
          <Link className="brand-lockup" to="/register">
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
                <span className="eyebrow">GET YOUR TEAM IN SYNC</span>
                <h2>Create your account</h2>
                <p>Start tracking issues with clarity and confidence.</p>
              </div>

              {displayedError && (
                <div className="form-message form-message-error" role="alert">{displayedError}</div>
              )}

              <form className="auth-form register-form" onSubmit={handleSubmit} noValidate>
                <label htmlFor="register-name">Full name</label>
                <input
                  autoComplete="name"
                  id="register-name"
                  name="name"
                  type="text"
                  placeholder="Alex Morgan"
                  value={values.name}
                  onChange={updateField}
                  aria-invalid={Boolean(displayedError)}
                />

                <label htmlFor="register-email">Work email</label>
                <input
                  autoComplete="email"
                  id="register-email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  value={values.email}
                  onChange={updateField}
                  aria-invalid={Boolean(displayedError)}
                />

                <label htmlFor="register-password">Password</label>
                <input
                  autoComplete="new-password"
                  id="register-password"
                  name="password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={values.password}
                  onChange={updateField}
                  aria-invalid={Boolean(displayedError)}
                />

                <label htmlFor="register-confirm-password">Confirm password</label>
                <input
                  autoComplete="new-password"
                  id="register-confirm-password"
                  name="confirmPassword"
                  type="password"
                  placeholder="Enter your password again"
                  value={values.confirmPassword}
                  onChange={updateField}
                  aria-invalid={Boolean(displayedError)}
                />

                <button className="submit-button" type="submit" disabled={submitting || authLoading}>
                  {submitting ? 'Creating account…' : 'Create account'}
                  {!submitting && <ArrowRight size={17} />}
                </button>
              </form>

              <p className="auth-switch">
                Already have an account? <Link to="/login">Sign in</Link>
              </p>
              <p className="auth-privacy">By creating an account, you agree to keep your team’s work secure.</p>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

export default RegisterPage
