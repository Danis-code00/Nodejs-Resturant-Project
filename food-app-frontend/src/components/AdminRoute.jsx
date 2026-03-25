import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function AdminRoute({ children }) {
  const { token, user } = useAuthStore()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
  }, [])

  if (!ready) return null
  if (!token) return <Navigate to="/auth" replace />
  if (user?.usertype !== 'admin') return <Navigate to="/" replace />
  return children
}