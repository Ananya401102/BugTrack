import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Bug,
  CirclePlus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import api from '../api/axios'
import WorkspaceShell from '../components/WorkspaceShell.jsx'
import './BugsPage.css'

const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed']
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']
const CATEGORIES = ['UI', 'Backend', 'Database', 'Other']

const EMPTY_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  category: 'Other',
}

const getApiError = (error) =>
  error.response?.data?.message || 'Something went wrong. Please try again.'

const getBadgeClass = (value) =>
  String(value || 'other').toLowerCase().replace(/\s+/g, '-')

const formatDate = (dateValue) => {
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function BugsPage() {
  const [bugs, setBugs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [formOpen, setFormOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const fetchBugs = useCallback(async (signal) => {
    const response = await api.get('/bugs', { signal })
    if (!Array.isArray(response.data?.bugs)) {
      throw new Error('The server returned an invalid bug list.')
    }
    return response.data.bugs
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchBugs(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setBugs(items)
      })
      .catch((requestError) => {
        if (controller.signal.aborted || requestError.code === 'ERR_CANCELED') return
        setError(getApiError(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [fetchBugs])

  const visibleBugs = useMemo(() => {
    const query = search.trim().toLowerCase()
    return bugs.filter((bug) => {
      const matchesStatus = !statusFilter || bug.status === statusFilter
      const matchesPriority = !priorityFilter || bug.priority === priorityFilter
      const searchableText = [bug.title, bug.description, bug.category]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return matchesStatus && matchesPriority && (!query || searchableText.includes(query))
    })
  }, [bugs, priorityFilter, search, statusFilter])

  const retryFetch = useCallback(() => {
    setLoading(true)
    setError('')
    fetchBugs()
      .then(setBugs)
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false))
  }, [fetchBugs])

  const handleCreate = async (event) => {
    event.preventDefault()
    if (creating) return

    const title = form.title.trim()
    const description = form.description.trim()
    if (!title || !description) {
      setFormError('Enter both a title and description.')
      return
    }

    setCreating(true)
    setFormError('')
    setError('')
    try {
      const response = await api.post('/bugs', {
        title,
        description,
        priority: form.priority,
        category: form.category,
      })
      if (!response.data?.bug) {
        throw new Error('The server did not return the created bug.')
      }

      setBugs((current) => [response.data.bug, ...current])
      setForm(EMPTY_FORM)
      setFormOpen(false)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setCreating(false)
    }
  }

  const updateBug = async (bug, field, value) => {
    if (updatingId) return

    setUpdatingId(bug._id)
    setError('')
    try {
      const response = await api.put(`/bugs/${bug._id}`, { [field]: value })
      if (!response.data?.bug) {
        throw new Error('The server did not return the updated bug.')
      }
      setBugs((current) =>
        current.map((item) => (item._id === bug._id ? response.data.bug : item)),
      )
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setUpdatingId(null)
    }
  }

  const deleteBug = async (bug) => {
    const confirmed = window.confirm(`Delete "${bug.title}"? This action cannot be undone.`)
    if (!confirmed || deletingId) return

    setDeletingId(bug._id)
    setError('')
    try {
      await api.delete(`/bugs/${bug._id}`)
      setBugs((current) => current.filter((item) => item._id !== bug._id))
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setDeletingId(null)
    }
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('')
    setPriorityFilter('')
  }

  return (
    <WorkspaceShell active="bugs">
      <section className="dashboard-heading bugs-page-heading">
        <div>
          <span className="dashboard-eyebrow">ISSUE MANAGEMENT</span>
          <h1>Bugs</h1>
          <p>Track, prioritize, and resolve the issues in your workspace.</p>
        </div>
        <button
          className="bug-create-button"
          type="button"
          onClick={() => {
            setFormError('')
            setFormOpen((open) => !open)
          }}
        >
          {formOpen ? <X size={17} /> : <CirclePlus size={17} />}
          {formOpen ? 'Close form' : 'Create bug'}
        </button>
      </section>

      {error && (
        <section className="dashboard-error" role="alert">
          <AlertCircle size={19} />
          <span>{error}</span>
          <button type="button" onClick={retryFetch}>Retry</button>
        </section>
      )}

      {formOpen && (
        <section className="bug-form-panel" aria-labelledby="create-bug-heading">
          <div className="bug-form-heading">
            <div>
              <span className="dashboard-eyebrow">NEW ISSUE</span>
              <h2 id="create-bug-heading">Create a bug</h2>
            </div>
            <button
              className="bug-form-close"
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close create bug form"
            >
              <X size={18} />
            </button>
          </div>

          {formError && <p className="bug-form-error" role="alert">{formError}</p>}
          <form className="bug-create-form" onSubmit={handleCreate} noValidate>
            <label className="bug-field bug-field-title">
              <span>Title <b>*</b></span>
              <input
                type="text"
                maxLength={160}
                placeholder="Briefly describe the issue"
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                aria-invalid={Boolean(formError && !form.title.trim())}
              />
            </label>
            <label className="bug-field bug-field-description">
              <span>Description <b>*</b></span>
              <textarea
                rows="4"
                maxLength={5000}
                placeholder="What happened, and what did you expect?"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                aria-invalid={Boolean(formError && !form.description.trim())}
              />
            </label>
            <label className="bug-field">
              <span>Priority</span>
              <select
                value={form.priority}
                onChange={(event) => setForm((current) => ({ ...current, priority: event.target.value }))}
              >
                {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
              </select>
            </label>
            <label className="bug-field">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
              >
                {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <div className="bug-form-actions">
              <button
                className="bug-cancel-button"
                type="button"
                disabled={creating}
                onClick={() => {
                  setFormOpen(false)
                  setFormError('')
                }}
              >
                Cancel
              </button>
              <button className="bug-create-button" type="submit" disabled={creating}>
                {creating ? 'Creating…' : 'Create bug'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="bug-list-panel" aria-labelledby="bug-list-heading">
        <div className="bug-list-heading">
          <div>
            <span className="dashboard-eyebrow">WORKSPACE ISSUES</span>
            <h2 id="bug-list-heading">All bugs</h2>
            <p>Manage status and priority right from the list.</p>
          </div>
          {!loading && !error && (
            <span className="bug-list-count">
              {visibleBugs.length} {visibleBugs.length === 1 ? 'bug' : 'bugs'}
            </span>
          )}
        </div>

        <div className="bug-filters">
          <label className="bug-search">
            <Search size={16} />
            <span className="visually-hidden">Search bugs</span>
            <input
              type="search"
              placeholder="Search title, description, or category"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="bug-filter-select">
            <span className="visually-hidden">Filter by status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">All statuses</option>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label className="bug-filter-select">
            <span className="visually-hidden">Filter by priority</span>
            <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
              <option value="">All priorities</option>
              {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
            </select>
          </label>
        </div>

        {loading ? (
          <div className="bugs-loading" role="status" aria-label="Loading bugs">
            <span /><span /><span /><span />
          </div>
        ) : error ? null : visibleBugs.length === 0 ? (
          <div className="empty-state bug-empty-state">
            <span className="empty-state-icon"><Bug size={22} /></span>
            <h3>{bugs.length === 0 ? 'No bugs yet' : 'No matching bugs'}</h3>
            <p>
              {bugs.length === 0
                ? 'Create your first bug to start tracking work.'
                : 'Try adjusting your search or filters.'}
            </p>
            {bugs.length > 0 && (
              <button className="bug-clear-filters" type="button" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="bugs-table-wrap">
            <table className="bugs-table management-bugs-table">
              <thead>
                <tr>
                  <th scope="col">Issue</th>
                  <th scope="col">Priority</th>
                  <th scope="col">Status</th>
                  <th scope="col">Category</th>
                  <th scope="col">Created</th>
                  <th scope="col"><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {visibleBugs.map((bug) => (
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
                      <label className="inline-edit-field">
                        <span className="visually-hidden">Priority for {bug.title}</span>
                        <select
                          className={`priority-select priority-${getBadgeClass(bug.priority)}`}
                          value={bug.priority || 'Medium'}
                          disabled={Boolean(updatingId)}
                          onChange={(event) => updateBug(bug, 'priority', event.target.value)}
                        >
                          {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
                        </select>
                      </label>
                    </td>
                    <td>
                      <label className="inline-edit-field">
                        <span className="visually-hidden">Status for {bug.title}</span>
                        <select
                          className={`status-select status-${getBadgeClass(bug.status)}`}
                          value={bug.status || 'Open'}
                          disabled={Boolean(updatingId)}
                          onChange={(event) => updateBug(bug, 'status', event.target.value)}
                        >
                          {STATUSES.map((status) => <option key={status}>{status}</option>)}
                        </select>
                      </label>
                    </td>
                    <td><span className="category-value">{bug.category || 'Uncategorized'}</span></td>
                    <td><span className="date-value">{formatDate(bug.createdAt)}</span></td>
                    <td>
                      <button
                        className="bug-delete-button"
                        type="button"
                        disabled={Boolean(deletingId)}
                        onClick={() => deleteBug(bug)}
                        aria-label={`Delete ${bug.title}`}
                      >
                        {deletingId === bug._id ? 'Deleting…' : <Trash2 size={15} />}
                      </button>
                    </td>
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

export default BugsPage
