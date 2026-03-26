import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import RestaurantsPanel from '../components/admin/RestaurantsPanel'
import FoodPanel from '../components/admin/FoodPanel'
import CategoriesPanel from '../components/admin/CategoriesPanel'
import OrdersPanel from '../components/admin/OrdersPanel'
import s from '../components/admin/adminStyles'

const TABS = ['Restaurants', 'Food Items', 'Categories', 'Orders']

export default function Admin() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('Restaurants')

  return (
    <div style={s.page}>
      <div style={s.nav}>
        <span style={s.navLogo}>⚙️ Admin Panel</span>
        <button style={s.navBtn} onClick={() => navigate('/')}>← Back to App</button>
      </div>
      <div style={s.tabs}>
        {TABS.map((t) => (
          <button key={t} style={{ ...s.tab, ...(tab === t ? s.activeTab : {}) }} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      <div style={s.body}>
        {tab === 'Restaurants' && <RestaurantsPanel />}
        {tab === 'Food Items' && <FoodPanel />}
        {tab === 'Categories' && <CategoriesPanel />}
        {tab === 'Orders' && <OrdersPanel />}
      </div>
    </div>
  )
}
