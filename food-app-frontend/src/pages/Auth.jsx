import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { login, register } from '../api'

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ username: '', email: '', password: '', phone: '', answer: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async () => {
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        const { data } = await login({ email: form.email, password: form.password })
        if (!data.success) return setError(data.message || 'Login failed')
        setAuth(data.token, data.user)
        navigate('/')
      } else {
        const { data } = await register(form)
        if (!data.success) return setError(data.message || 'Registration failed')
        setMode('login')
        setError('Registered! Please log in.')
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.brand}>🍔 FoodApp</div>
        <h2 style={s.title}>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>

        {mode === 'register' && (
          <>
            <input style={s.input} name="username" placeholder="Username" value={form.username} onChange={handle} />
            <input style={s.input} name="phone" placeholder="Phone number" value={form.phone} onChange={handle} />
            <input style={s.input} name="address" placeholder="Address" value={form.address} onChange={handle} />
            <input style={s.input} name="answer" placeholder="Security answer (e.g. pet name)" value={form.answer} onChange={handle} />
          </>
        )}
        <input style={s.input} name="email" placeholder="Email" value={form.email} onChange={handle} />
        <input style={s.input} name="password" type="password" placeholder="Password" value={form.password} onChange={handle} />

        {error && <p style={s.error}>{error}</p>}

        <button style={s.btn} onClick={submit} disabled={loading}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Log In' : 'Register'}
        </button>

        <p style={s.toggle}>
          {mode === 'login' ? "Don't have an account? " : 'Already have one? '}
          <span style={s.link} onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
            {mode === 'login' ? 'Register' : 'Log in'}
          </span>
        </p>
      </div>
    </div>
  )
}

const s = {
  page: {
    minHeight: '100vh',
    background: '#f5f0e8',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'sans-serif',
  },
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 4px 32px rgba(0,0,0,0.10)',
  },
  brand: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#1a1107',
    marginBottom: '1rem',
    textAlign: 'center',
  },
  title: {
    fontFamily: 'Georgia,serif',
    fontSize: '22px',
    fontWeight: '500',
    color: '#1a1107',
    margin: '0 0 1.5rem',
    textAlign: 'center',
  },
  input: {
    width: '100%',
    padding: '11px 14px',
    marginBottom: '12px',
    border: '1px solid #e5d9c5',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    background: '#faf8f4',
    boxSizing: 'border-box',
    color: '#1a1107',
  },
  btn: {
    width: '100%',
    padding: '12px',
    background: '#1a1107',
    color: '#f5e6c8',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '4px',
  },
  error: {
    color: '#c0392b',
    fontSize: '13px',
    marginBottom: '8px',
    textAlign: 'center',
  },
  toggle: {
    textAlign: 'center',
    fontSize: '13px',
    color: '#888',
    marginTop: '1rem',
  },
  link: {
    color: '#ba7517',
    cursor: 'pointer',
    fontWeight: '600',
  },
}