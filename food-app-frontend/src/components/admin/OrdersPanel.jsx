import { useEffect, useState } from 'react'
import { getAllOrders, updateOrderStatus } from '../../api'
import s from './adminStyles'

const STATUS_OPTIONS = ['preparing', 'prepared', 'on the way', 'delivered']
const STATUS_COLORS = {
  'preparing':  { bg: '#fff7ed', color: '#c2410c' },
  'prepared':   { bg: '#fefce8', color: '#a16207' },
  'on the way': { bg: '#eff6ff', color: '#1d4ed8' },
  'delivered':  { bg: '#f0fdf4', color: '#15803d' },
}

export default function OrdersPanel() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)

  const load = () => {
    setLoading(true)
    getAllOrders()
      .then(({ data }) => setOrders(data?.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const changeStatus = async (orderId, status) => {
    setUpdating(orderId)
    try {
      await updateOrderStatus(orderId, { status })
      load()
    } catch { alert('Status update failed') }
    finally { setUpdating(null) }
  }

  if (loading) return <p style={s.dimMsg}>Loading orders…</p>

  return (
    <div>
      <div style={s.panelHeader}>
        <h2 style={s.panelTitle}>Orders ({orders.length})</h2>
      </div>

      {orders.length === 0 ? (
        <p style={s.dimMsg}>No orders yet.</p>
      ) : (
        <div style={s.listGrid}>
          {orders.map((order) => {
            const sc = STATUS_COLORS[order.status] || { bg: '#f5f5f5', color: '#888' }
            return (
              <div key={order._id} style={s.orderCard}>
                <div style={s.orderHeader}>
                  <div>
                    <p style={s.orderNum}>Order #{order._id.slice(-6).toUpperCase()}</p>
                    <p style={s.orderMeta}>{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <span style={{ ...s.statusBadge, background: sc.bg, color: sc.color }}>
                    {order.status}
                  </span>
                </div>

                {order.buyer && (
                  <div style={s.buyerRow}>
                    <span style={s.buyerLabel}>👤 Buyer:</span>
                    <span style={s.buyerName}>{order.buyer.username}</span>
                    <span style={s.buyerEmail}>{order.buyer.email}</span>
                    {order.buyer.phone && <span style={s.buyerEmail}>📞 {order.buyer.phone}</span>}
                  </div>
                )}

                <div style={s.foodList}>
                  {order.foods?.map((f, i) => (
                    <div key={i} style={s.foodRow}>
                      <span style={s.foodName}>{f.title}</span>
                      <span style={s.foodPrice}>Rs. {f.price}</span>
                    </div>
                  ))}
                </div>

                <div style={s.statusRow}>
                  <span style={s.statusLabel}>Update status:</span>
                  <div style={s.statusBtns}>
                    {STATUS_OPTIONS.map((st) => (
                      <button
                        key={st}
                        disabled={updating === order._id || order.status === st}
                        onClick={() => changeStatus(order._id, st)}
                        style={{
                          ...s.statusBtn,
                          ...(order.status === st ? { background: '#1a1107', color: '#f5e6c8' } : {}),
                          opacity: updating === order._id ? 0.5 : 1,
                        }}
                      >{st}</button>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
