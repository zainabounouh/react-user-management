import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'people-manager-users'
const emptyForm = { name: '', email: '', company: '' }

export default function App() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    async function loadUsers() {
      try {
        const savedUsers = localStorage.getItem(STORAGE_KEY)
        if (savedUsers) {
          setUsers(JSON.parse(savedUsers))
        } else {
          const response = await fetch('https://jsonplaceholder.typicode.com/users')
          if (!response.ok) throw new Error('Could not load users.')
          const data = await response.json()
          const initialUsers = data.slice(0, 8).map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            company: user.company.name
          }))
          setUsers(initialUsers)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(initialUsers))
        }
      } catch {
        setError('The sample users could not be loaded. Check your internet connection and refresh.')
      } finally {
        setLoading(false)
      }
    }
    loadUsers()
  }, [])

  useEffect(() => {
    if (!loading && users.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
    }
  }, [users, loading])

  const filteredUsers = useMemo(() => {
    const term = search.toLowerCase().trim()
    if (!term) return users
    return users.filter(user =>
      `${user.name} ${user.email} ${user.company}`.toLowerCase().includes(term)
    )
  }, [users, search])

  function handleChange(event) {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.company.trim()) {
      setNotice('Please complete all fields.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setNotice('Please enter a valid email address.')
      return
    }

    if (editingId !== null) {
      setUsers(current => current.map(user =>
        user.id === editingId ? { ...user, ...form } : user
      ))
      setNotice('User updated.')
    } else {
      const newUser = { id: Date.now(), ...form }
      setUsers(current => [newUser, ...current])
      setNotice('User added.')
    }
    setForm(emptyForm)
    setEditingId(null)
  }

  function startEdit(user) {
    setEditingId(user.id)
    setForm({ name: user.name, email: user.email, company: user.company })
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
    setNotice('')
  }

  function deleteUser(id) {
    const confirmed = window.confirm('Delete this user?')
    if (!confirmed) return
    setUsers(current => current.filter(user => user.id !== id))
    if (editingId === id) cancelEdit()
    setNotice('User deleted.')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="logo" href="/" aria-label="People Manager home"><span>PM</span> People Manager</a>
        <span className="top-label">REACT PRACTICE PROJECT</span>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>People <em>directory</em></h1>
          <p className="intro-text">Manage your contacts in one simple place.</p>
        </div>
        <div className="total-card"><span>CONTACTS</span><strong>{users.length}</strong></div>
      </section>

      <section className="content-grid">
        <aside className="form-panel">
          <p className="panel-kicker">{editingId !== null ? 'EDIT CONTACT' : 'NEW CONTACT'}</p>
          <h2>{editingId !== null ? 'Update details' : 'Add a person'}</h2>
          <form onSubmit={handleSubmit}>
            <label>Full name<input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Sara Ahmed" /></label>
            <label>Email address<input name="email" type="email" value={form.email} onChange={handleChange} placeholder="sara@example.com" /></label>
            <label>Company<input name="company" value={form.company} onChange={handleChange} placeholder="Company name" /></label>
            <button className="primary-button" type="submit">{editingId !== null ? 'Save changes' : 'Add contact'}</button>
            {editingId !== null && <button className="cancel-button" type="button" onClick={cancelEdit}>Cancel</button>}
          </form>
          {notice && <p className="notice" role="status">{notice}</p>}
        </aside>

        <section className="list-panel">
          <div className="list-heading">
            <div><p className="panel-kicker">YOUR CONTACTS</p><h2>All people <span>{filteredUsers.length}</span></h2></div>
            <input className="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search contacts..." aria-label="Search contacts" />
          </div>

          {loading ? <p className="state">Loading sample contacts...</p> : error ? <p className="state error">{error}</p> : (
            <div className="user-list">
              {filteredUsers.map(user => (
                <article className="user-row" key={user.id}>
                  <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
                  <div className="user-info"><strong>{user.name}</strong><span>{user.email}</span><small>{user.company}</small></div>
                  <div className="actions">
                    <button type="button" onClick={() => startEdit(user)} aria-label={`Edit ${user.name}`}>Edit</button>
                    <button type="button" className="delete" onClick={() => deleteUser(user.id)} aria-label={`Delete ${user.name}`}>Delete</button>
                  </div>
                </article>
              ))}
              {filteredUsers.length === 0 && <p className="state">No contacts found.</p>}
            </div>
          )}
          <p className="data-note">Sample contacts are loaded from JSONPlaceholder. Your changes are saved in this browser.</p>
        </section>
      </section>
      <footer>Built with React · useState · useEffect · useMemo · Fetch API · localStorage</footer>
    </main>
  )
}
