import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { getUser, updateUser, updatePassword, deleteUser } from '../api'

export default function Profile() {
  const { user, setAuth, updateUser: setUser, logout } = useAuthStore()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [editForm, setEditForm] = useState({ username: '', email: '', phone: '', address: '' })
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '' })
  const [msg, setMsg] = useState({ profile: '', pw: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('profile') // 'profile' | 'password'

  useEffect(() => {
    getUser()
      .then(({ data }) => {
        const u = data?.user
        setProfile(u)
        setEditForm({
          username: u?.username || '',
          email: u?.email || '',
          phone: u?.phone || '',
          address: u?.address?.join(', ') || '',
        })
      })
      .catch((err) => {
        if (err?.response?.status === 401) navigate('/auth')
        else setError('Could not load your profile. Please try again.')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleProfileUpdate = async () => {
    setMsg({ ...msg, profile: '' })
    try {
      const { data } = await updateUser({
        username: editForm.username,
        email: editForm.email,
        phone: editForm.phone,
        address: editForm.address ? editForm.address.split(',').map((a) => a.trim()) : [],
      })
      if (data.success) {
        setMsg({ ...msg, profile: 'Profile updated!' })
        setUser(data.updatedUser)
      } else {
        setMsg({ ...msg, profile: data.message || 'Update failed' })
      }
    } catch (err) {
      setMsg({ ...msg, profile: err?.response?.data?.message || 'Error' })
    }
  }

  const handlePasswordUpdate = async () => {
    setMsg({ ...msg, pw: '' })
    try {
      const { data } = await updatePassword(pwForm)
      setMsg({ ...msg, pw: data.success ? 'Password updated!' : data.message || 'Failed' })
      if (data.success) setPwForm({ oldPassword: '', newPassword: '' })
    } catch (err) {
      setMsg({ ...msg, pw: err?.response?.data?.message || 'Error' })
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete your account? This cannot be undone.')) return
    try {
      await deleteUser(profile._id)
      logout()
      navigate('/auth')
    } catch (err) {
      alert('Delete failed')
    }
  }

  if (loading) return <div style={s.center}>Loading…</div>
  if (error) return <div style={{ ...s.center, color: '#991b1b' }}>{error}</div>

  return (
    <div style={s.page}>
      <div style={s.nav}>
        <button style={s.back} onClick={() => navigate('/')}>← Home</button>
        <span style={s.navTitle}>Your Profile</span>
        <div />
      </div>

      <div style={s.container}>
        {/* User card */}
        <div style={s.userCard}>
          <img src={profile?.profile} alt="avatar" style={s.avatar} />
          <div>
            <h2 style={s.name}>{profile?.username}</h2>
            <p style={s.email}>{profile?.email}</p>
            <span style={s.roleBadge}>{profile?.usertype}</span>
          </div>
        </div>

        {/* Tabs */}
        <div style={s.tabs}>
          <button style={{ ...s.tab, ...(tab === 'profile' ? s.activeTab : {}) }} onClick={() => setTab('profile')}>Edit Profile</button>
          <button style={{ ...s.tab, ...(tab === 'password' ? s.activeTab : {}) }} onClick={() => setTab('password')}>Change Password</button>
        </div>

        {tab === 'profile' && (
          <div style={s.card}>
            {['username', 'email', 'phone'].map((field) => (
              <div key={field} style={s.field}>
                <label style={s.label}>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
                <input
                  style={s.input}
                  value={editForm[field]}
                  onChange={(e) => setEditForm({ ...editForm, [field]: e.target.value })}
                />
              </div>
            ))}
            <div style={s.field}>
              <label style={s.label}>Address (comma-separated)</label>
              <input
                style={s.input}
                value={editForm.address}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              />
            </div>
            {msg.profile && <p style={s.msg}>{msg.profile}</p>}
            <button style={s.btn} onClick={handleProfileUpdate}>Save Changes</button>
            <button style={s.deleteBtn} onClick={handleDelete}>Delete Account</button>
          </div>
        )}

        {tab === 'password' && (
          <div style={s.card}>
            <div style={s.field}>
              <label style={s.label}>Current Password</label>
              <input style={s.input} type="password" value={pwForm.oldPassword} onChange={(e) => setPwForm({ ...pwForm, oldPassword: e.target.value })} />
            </div>
            <div style={s.field}>
              <label style={s.label}>New Password</label>
              <input style={s.input} type="password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
            </div>
            {msg.pw && <p style={s.msg}>{msg.pw}</p>}
            <button style={s.btn} onClick={handlePasswordUpdate}>Update Password</button>
          </div>
        )}
      </div>
    </div>
  )
}

const s = {
  page: {
    minHeight: '100vh',
    background: '#f5f0e8',
    fontFamily: 'sans-serif',
  },
  center: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    color: '#888',
  },
  nav: {
    background: '#1a1107',
    padding: '0 2rem',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    background: 'none',
    border: '1px solid #5c3d10',
    color: '#9e7c4a',
    padding: '6px 14px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  navTitle: {
    color: '#f5e6c8',
    fontSize: '16px',
    fontWeight: '600',
  },
  container: {
    maxWidth: '600px',
    margin: '2rem auto',
    padding: '0 1rem',
  },
  userCard: {
    background: '#fff',
    borderRadius: '14px',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
    marginBottom: '1.5rem',
  },
  avatar: {
    width: '70px',
    height: '70px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '3px solid #f5e6c8',
  },
  name: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#1a1107',
    margin: '0 0 4px',
  },
  email: {
    fontSize: '13px',
    color: '#888',
    margin: '0 0 8px',
  },
  roleBadge: {
    background: '#f5e6c8',
    color: '#ba7517',
    fontSize: '11px',
    fontWeight: '600',
    padding: '3px 10px',
    borderRadius: '20px',
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '1rem',
  },
  tab: {
    padding: '8px 18px',
    background: '#fff',
    border: '1px solid #e5d9c5',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
    color: '#888',
  },
  activeTab: {
    background: '#1a1107',
    color: '#f5e6c8',
    border: '1px solid #1a1107',
  },
  card: {
    background: '#fff',
    borderRadius: '14px',
    padding: '1.5rem',
    boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
  },
  field: {
    marginBottom: '14px',
  },
  label: {
    display: 'block',
    fontSize: '12px',
    fontWeight: '600',
    color: '#888',
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  input: {
    width: '100%',
    padding: '10px 14px',
    border: '1px solid #e5d9c5',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    background: '#faf8f4',
    color: '#1a1107',
    boxSizing: 'border-box',
  },
  msg: {
    fontSize: '13px',
    color: '#2d6a4f',
    marginBottom: '10px',
  },
  btn: {
    width: '100%',
    padding: '11px',
    background: '#1a1107',
    color: '#f5e6c8',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '4px',
  },
  deleteBtn: {
    width: '100%',
    padding: '11px',
    background: 'none',
    color: '#c0392b',
    border: '1px solid #c0392b',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    marginTop: '10px',
  },
}