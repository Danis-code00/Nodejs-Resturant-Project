import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Auth from './pages/Auth'
import Home from './pages/Home'
import RestaurantDetail from './pages/RestaurantDetail'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import Orders from './pages/Orders'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

      <Route path="/orders" element={
        <ProtectedRoute><Orders /></ProtectedRoute>
        } />

        <Route path="/auth" element={
          <Auth />
          } />

        <Route path="/" element={
          <ProtectedRoute><Home /></ProtectedRoute>
        } />

        <Route path="/restaurant/:id" element={
          <ProtectedRoute><RestaurantDetail /></ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute><Profile /></ProtectedRoute>
        } />

        <Route path="/admin" element={
          <AdminRoute><Admin /></AdminRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}