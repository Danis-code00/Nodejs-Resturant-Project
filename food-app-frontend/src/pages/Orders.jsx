import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyOrders } from '../api'

const STATUS_COLORS = {
  'preparing': { bg: '#fff7ed', color: '#c2410c' },
  'prepared': { bg: '#fefce8', color: '#a16207' },
  'on the way': { bg: '#eff6ff', color: '#1d4ed8' },
  'delivered': { bg: '#f0fdf4', color: '#15803d' },
}

export default function Orders() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getMyOrders()
      .then(({ data }) => setOrders(data?.orders || []))
      .catch(() => setError('Could not load your orders. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={s.page}>
      <div style={s.nav}>
        <button style={s.back} onClick={() => navigate('/')}>← Home</button>
        <span style={s.navTitle}>My Orders</span>
        <div />
      </div>

      <div style={s.container}>
        {error ? (
          <p style={s.error}>{error}</p>
        ) : loading ? (
          <p style={s.msg}>Loading orders…</p>
        ) : orders.length === 0 ? (
          <div style={s.empty}>
            <p style={s.emptyIcon}>🛍️</p>
            <p style={s.emptyText}>No orders yet</p>
            <button style={s.shopBtn} onClick={() => navigate('/')}>Start Ordering</button>
          </div>
        ) : (
          <>
            <h2 style={s.sectionTitle}>Your Orders ({orders.length})</h2>
            <div style={s.list}>
              {orders.map((order) => {
                const sc = STATUS_COLORS[order.status] || { bg: '#f5f5f5', color: '#888' }
                const total = order.foods?.reduce((sum, f) => sum + (f.price || 0), 0)
                return (
                  <div key={order._id} style={s.card}>
                    {/* Header */}
                    <div style={s.cardHeader}>
                      <div>
                        <p style={s.orderId}>Order #{order._id.slice(-6).toUpperCase()}</p>
                        <p style={s.orderDate}>{new Date(order.createdAt).toLocaleString()}</p>
                      </div>
                      <span style={{ ...s.statusBadge, background: sc.bg, color: sc.color }}>
                        {order.status}
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div style={s.progress}>
                      {['preparing', 'on the way', 'delivered'].map((step, i) => {
                        const steps = ['preparing', 'prepared', 'on the way', 'delivered']
                        const currentIdx = steps.indexOf(order.status)
                        const stepIdx = steps.indexOf(step)
                        const done = currentIdx >= stepIdx
                        return (
                          <div key={step} style={s.progressStep}>
                            <div style={{ ...s.progressDot, background: done ? '#ba7517' : '#e5d9c5' }} />
                            <p style={{ ...s.progressLabel, color: done ? '#ba7517' : '#bbb' }}>{step}</p>
                          </div>
                        )
                      })}
                    </div>

                    {/* Food items */}
                    <div style={s.foodList}>
                      {order.foods?.map((f, i) => (
                        <div key={i} style={s.foodRow}>
                          <span style={s.foodName}>{f.title}</span>
                          <span style={s.foodDesc}>{f.description}</span>
                          <span style={s.foodPrice}>Rs. {f.price}</span>
                        </div>
                      ))}
                    </div>

                    {/* Total */}
                    <div style={s.totalRow}>
                      <span style={s.totalLabel}>Total</span>
                      <span style={s.totalAmount}>Rs. {total}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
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
    maxWidth: '700px',
    margin: '0 auto',
    padding: '2rem 1rem',
  },
  msg: {
    color: '#aaa',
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
  empty: {
    textAlign: 'center',
    marginTop: '4rem',
  },
  emptyIcon: {
    fontSize: '48px',
    margin: '0 0 12px',
  },
  emptyText: {
    fontSize: '16px',
    color: '#888',
    margin: '0 0 1.5rem',
  },
  shopBtn: {
    background: '#1a1107',
    color: '#f5e6c8',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 28px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  sectionTitle: {
    fontFamily: 'Georgia,serif',
    fontSize: '20px',
    fontWeight: '500',
    color: '#1a1107',
    marginBottom: '1.25rem',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  card: {
    background: '#fff',
    borderRadius: '14px',
    padding: '1.25rem',
    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '14px',
  },
  orderId: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#1a1107',
    margin: '0 0 2px',
  },
  orderDate: {
    fontSize: '11px',
    color: '#aaa',
    margin: 0,
  },
  statusBadge: {
    fontSize: '11px',
    fontWeight: '700',
    padding: '4px 12px',
    borderRadius: '20px',
  },
  progress: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '14px',
    padding: '10px 0',
    borderTop: '1px solid #f0e8d8',
    borderBottom: '1px solid #f0e8d8',
  },
  progressStep: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
  },
  progressDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  progressLabel: {
    fontSize: '10px',
    fontWeight: '500',
    textAlign: 'center',
  },
  foodList: {
    background: '#faf8f4',
    borderRadius: '8px',
    padding: '10px',
    marginBottom: '10px',
  },
  foodRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '5px 0',
    borderBottom: '1px solid #f0e8d8',
  },
  foodName: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#1a1107',
    flex: 1,
  },
  foodDesc: {
    fontSize: '11px',
    color: '#aaa',
    flex: 2,
  },
  foodPrice: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#ba7517',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    paddingTop: '8px',
  },
  totalLabel: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#888',
  },
  totalAmount: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#1a1107',
  },
}