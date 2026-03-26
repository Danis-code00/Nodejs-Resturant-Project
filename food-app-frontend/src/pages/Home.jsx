import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { getAllRestaurants } from '../api'

export default function Home() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    getAllRestaurants()
      .then(({ data }) => setRestaurants(data?.resturants || []))
      .catch(() => setError('Could not load restaurants. Please check your connection and try again.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = restaurants.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase())
  )

  const handleLogout = () => { logout(); navigate('/auth') }

  return (
    <div style={s.page}>
      {/* Navbar */}
      <div style={s.nav}>
        <span style={s.navLogo}>🍔 FoodApp</span>
        <div style={s.navRight}>
          {user?.usertype === 'admin' && (
            <button style={s.navBtn} onClick={() => navigate('/admin')}>⚙️ Admin</button>
          )}
          <button style={s.navBtn} onClick={() => navigate('/orders')}>My Orders</button>
          <button style={s.navBtn} onClick={() => navigate('/profile')}>Profile</button>
          <button style={s.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Hero */}
      <div style={s.hero}>
        <h1 style={s.heroH}>What are you craving?</h1>
        <p style={s.heroP}>Order from the best restaurants near you</p>
        <input
          style={s.search}
          placeholder="Search restaurants…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Grid */}
      <div style={s.container}>
        <h2 style={s.sectionTitle}>All Restaurants</h2>
        {error ? (
          <p style={s.error}>{error}</p>
        ) : loading ? (
          <p style={s.msg}>Loading…</p>
        ) : filtered.length === 0 ? (
          <p style={s.msg}>No restaurants found.</p>
        ) : (
          <div style={s.grid}>
            {filtered.map((r) => (
              <div key={r._id} style={s.card} onClick={() => navigate(`/restaurant/${r._id}`)}>
                <div style={s.imgWrap}>
                  <img src={r.imageUrl} alt={r.title} style={s.img} />
                  <span style={{ ...s.badge, background: r.isOpen ? '#2d6a4f' : '#7f1d1d' }}>
                    {r.isOpen ? 'Open' : 'Closed'}
                  </span>
                </div>
                <div style={s.cardBody}>
                  <div style={s.cardTop}>
                    <img src={r.logoUrl} alt="logo" style={s.logo2} />
                    <div>
                      <h3 style={s.cardTitle}>{r.title}</h3>
                      <p style={s.cardTime}>⏰ {r.times}</p>
                    </div>
                  </div>
                  <div style={s.ratingRow}>
                    <span style={s.stars}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    <span style={s.ratingCount}>{r.ratingCount} reviews</span>
                  </div>
                  <div style={s.tags}>
                    {r.delivery && <span style={s.tag}>🛵 Delivery</span>}
                    {r.pickup && <span style={s.tag}>🏃 Pickup</span>}
                  </div>
                  <button
                    style={{ ...s.viewBtn, opacity: r.isOpen ? 1 : 0.5 }}
                    onClick={(e) => { e.stopPropagation(); r.isOpen && navigate(`/restaurant/${r._id}`) }}
                  >
                    {r.isOpen ? 'View Menu' : 'Currently Closed'}
                  </button>
                </div>
              </div>
            ))}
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
  nav: {
    background: '#1a1107',
    padding: '0 2rem',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navLogo: {
    color: '#f5e6c8',
    fontSize: '18px',
    fontWeight: '600',
  },
  navRight: {
    display: 'flex',
    gap: '10px',
  },
  navBtn: {
    background: 'none',
    border: '1px solid #5c3d10',
    color: '#9e7c4a',
    padding: '6px 14px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  logoutBtn: {
    background: 'none',
    border: '1px solid #5c3d10',
    color: '#9e7c4a',
    padding: '6px 14px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  hero: {
    background: '#1a1107',
    padding: '3rem 2rem',
    textAlign: 'center',
  },
  heroH: {
    fontFamily: 'Georgia,serif',
    color: '#f5e6c8',
    fontSize: '32px',
    fontWeight: '500',
    margin: '0 0 8px',
  },
  heroP: {
    color: '#9e7c4a',
    fontSize: '15px',
    margin: '0 0 1.5rem',
  },
  search: {
    width: '100%',
    maxWidth: '480px',
    padding: '12px 16px',
    borderRadius: '10px',
    border: 'none',
    fontSize: '15px',
    outline: 'none',
    background: '#2e1e00',
    color: '#f5e6c8',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '2rem',
  },
  sectionTitle: {
    fontFamily: 'Georgia,serif',
    fontSize: '22px',
    fontWeight: '500',
    color: '#1a1107',
    marginBottom: '1.25rem',
  },
  msg: {
    color: '#888',
    textAlign: 'center',
    marginTop: '3rem',
  },
  error: {
    color: '#991b1b',
    background: '#fee2e2',
    padding: '12px 16px',
    borderRadius: '8px',
    textAlign: 'center',
    marginTop: '2rem',
    fontSize: '14px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  card: {
    background: '#fff',
    borderRadius: '14px',
    overflow: 'hidden',
    boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  imgWrap: {
    position: 'relative',
    height: '160px',
  },
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  badge: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '600',
    padding: '4px 10px',
    borderRadius: '20px',
  },
  cardBody: {
    padding: '1rem',
  },
  cardTop: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '8px',
  },
  logo2: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    objectFit: 'cover',
    border: '1px solid #eee',
  },
  cardTitle: {
    fontSize: '15px',
    fontWeight: '600',
    margin: '0 0 2px',
    color: '#1a1107',
  },
  cardTime: {
    fontSize: '12px',
    color: '#888',
    margin: 0,
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
  },
  stars: {
    color: '#ba7517',
    fontSize: '13px',
  },
  ratingCount: {
    fontSize: '12px',
    color: '#888',
  },
  tags: {
    display: 'flex',
    gap: '6px',
    marginBottom: '12px',
  },
  tag: {
    background: '#f5e6c8',
    color: '#ba7517',
    fontSize: '11px',
    fontWeight: '500',
    padding: '3px 10px',
    borderRadius: '20px',
  },
  viewBtn: {
    width: '100%',
    padding: '10px',
    background: '#1a1107',
    color: '#f5e6c8',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
  },
}