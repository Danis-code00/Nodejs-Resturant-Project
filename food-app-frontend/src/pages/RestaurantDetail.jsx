import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getRestaurantById, getFoodByRestaurant, placeOrder } from '../api'

export default function RestaurantDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [restaurant, setRestaurant] = useState(null)
  const [foods, setFoods] = useState([])
  const [cart, setCart] = useState([]) // [{ food, qty }]
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [ordering, setOrdering] = useState(false)
  const [orderMsg, setOrderMsg] = useState('')

  useEffect(() => {
    Promise.all([getRestaurantById(id), getFoodByRestaurant(id)])
      .then(([rRes, fRes]) => {
        setRestaurant(rRes.data?.data || null)
        setFoods(fRes.data?.food || [])
      })
      .catch(() => setError('Could not load restaurant. Please check your connection and try again.'))
      .finally(() => setLoading(false))
  }, [id])

  const addToCart = (food) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.food._id === food._id)
      if (existing) return prev.map((i) => i.food._id === food._id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { food, qty: 1 }]
    })
  }

  const removeFromCart = (foodId) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.food._id === foodId)
      if (existing?.qty === 1) return prev.filter((i) => i.food._id !== foodId)
      return prev.map((i) => i.food._id === foodId ? { ...i, qty: i.qty - 1 } : i)
    })
  }

  const cartTotal = cart.reduce((sum, i) => sum + i.food.price * i.qty, 0)

  const handleOrder = async () => {
    if (cart.length === 0) return
    setOrdering(true)
    try {
      const foods = cart.map((i) => ({
        title: i.food.title,
        price: i.food.price,
        description: i.food.description,
      }))
      const { data } = await placeOrder({ cart: foods, payment: {}, status: 'preparing' })
      if (data.success) {
        setOrderMsg('Order placed successfully! 🎉')
        setCart([])
      } else {
        setOrderMsg(data.message || 'Order failed')
      }
    } catch (err) {
      setOrderMsg(err?.response?.data?.message || 'Order failed')
    } finally {
      setOrdering(false)
    }
  }

  if (loading) return <div style={s.center}>Loading…</div>
  if (error) return <div style={{ ...s.center, color: '#991b1b' }}>{error}</div>
  if (!restaurant) return <div style={s.center}>Restaurant not found.</div>

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <button style={s.back} onClick={() => navigate('/')}>← Back</button>
        <div style={s.headerInner}>
          <img src={restaurant.imageUrl} alt={restaurant.title} style={s.coverImg} />
          <div style={s.overlay} />
          <div style={s.headerInfo}>
            <img src={restaurant.logoUrl} alt="logo" style={s.headerLogo} />
            <div>
              <h1 style={s.headerTitle}>{restaurant.title}</h1>
              <p style={s.headerMeta}>⏰ {restaurant.times}</p>
              <span style={{ ...s.badge, background: restaurant.isOpen ? '#2d6a4f' : '#7f1d1d' }}>
                {restaurant.isOpen ? 'Open' : 'Closed'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={s.body}>
        {/* Menu */}
        <div style={s.menu}>
          <h2 style={s.sectionTitle}>Menu</h2>
          {foods.length === 0 ? (
            <p style={s.msg}>No food items available.</p>
          ) : (
            <div style={s.foodGrid}>
              {foods.map((food) => {
                const inCart = cart.find((i) => i.food._id === food._id)
                return (
                  <div key={food._id} style={s.foodCard}>
                    <img src={food.imageUrl} alt={food.title} style={s.foodImg} />
                    <div style={s.foodBody}>
                      <h3 style={s.foodTitle}>{food.title}</h3>
                      <p style={s.foodDesc}>{food.description}</p>
                      <div style={s.foodFooter}>
                        <span style={s.price}>Rs. {food.price}</span>
                        {food.isAvailable ? (
                          <div style={s.qtyRow}>
                            {inCart ? (
                              <>
                                <button style={s.qtyBtn} onClick={() => removeFromCart(food._id)}>−</button>
                                <span style={s.qty}>{inCart.qty}</span>
                                <button style={s.qtyBtn} onClick={() => addToCart(food)}>+</button>
                              </>
                            ) : (
                              <button style={s.addBtn} onClick={() => addToCart(food)}>Add</button>
                            )}
                          </div>
                        ) : (
                          <span style={s.unavail}>Unavailable</span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Cart */}
        <div style={s.cart}>
          <h2 style={s.sectionTitle}>Your Cart</h2>
          {cart.length === 0 ? (
            <p style={s.msg}>Cart is empty</p>
          ) : (
            <>
              {cart.map((item) => (
                <div key={item.food._id} style={s.cartItem}>
                  <span style={s.cartName}>{item.food.title}</span>
                  <span style={s.cartQty}>x{item.qty}</span>
                  <span style={s.cartPrice}>Rs. {item.food.price * item.qty}</span>
                </div>
              ))}
              <div style={s.cartTotal}>
                <span>Total</span>
                <span style={{ fontWeight: '700' }}>Rs. {cartTotal}</span>
              </div>
              {orderMsg && <p style={s.orderMsg}>{orderMsg}</p>}
              <button style={s.orderBtn} onClick={handleOrder} disabled={ordering}>
                {ordering ? 'Placing order…' : 'Place Order'}
              </button>
            </>
          )}
        </div>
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
  header: {
    position: 'relative',
  },
  back: {
    position: 'absolute',
    top: '16px',
    left: '16px',
    zIndex: 10,
    background: 'rgba(0,0,0,0.5)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 14px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  headerInner: {
    position: 'relative',
    height: '220px',
  },
  coverImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)',
  },
  headerInfo: {
    position: 'absolute',
    bottom: '20px',
    left: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  headerLogo: {
    width: '56px',
    height: '56px',
    borderRadius: '10px',
    objectFit: 'cover',
    border: '2px solid #fff',
  },
  headerTitle: {
    color: '#fff',
    fontSize: '22px',
    fontFamily: 'Georgia,serif',
    margin: '0 0 4px',
  },
  headerMeta: {
    color: '#ddd',
    fontSize: '13px',
    margin: '0 0 6px',
  },
  badge: {
    color: '#fff',
    fontSize: '11px',
    fontWeight: '600',
    padding: '3px 10px',
    borderRadius: '20px',
  },
  body: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '2rem',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '2rem',
    alignItems: 'start',
  },
  menu: {},
  sectionTitle: {
    fontFamily: 'Georgia,serif',
    fontSize: '20px',
    fontWeight: '500',
    color: '#1a1107',
    marginBottom: '1rem',
  },
  msg: {
    color: '#888',
    fontSize: '14px',
  },
  foodGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  foodCard: {
    background: '#fff',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 10px rgba(0,0,0,0.07)',
    display: 'flex',
    gap: '0',
  },
  foodImg: {
    width: '110px',
    height: '100px',
    objectFit: 'cover',
    flexShrink: 0,
  },
  foodBody: {
    padding: '12px 14px',
    flex: 1,
  },
  foodTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a1107',
    margin: '0 0 4px',
  },
  foodDesc: {
    fontSize: '12px',
    color: '#888',
    margin: '0 0 10px',
    lineHeight: '1.4',
  },
  foodFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#ba7517',
  },
  qtyRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  qtyBtn: {
    width: '28px',
    height: '28px',
    background: '#f5e6c8',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '16px',
    color: '#1a1107',
    fontWeight: '700',
  },
  qty: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a1107',
    minWidth: '16px',
    textAlign: 'center',
  },
  addBtn: {
    background: '#1a1107',
    color: '#f5e6c8',
    border: 'none',
    borderRadius: '6px',
    padding: '6px 14px',
    fontSize: '12px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  unavail: {
    fontSize: '11px',
    color: '#aaa',
    fontStyle: 'italic',
  },
  cart: {
    background: '#fff',
    borderRadius: '14px',
    padding: '1.25rem',
    boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
    position: 'sticky',
    top: '20px',
  },
  cartItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 0',
    borderBottom: '1px solid #f0e8d8',
  },
  cartName: {
    flex: 1,
    fontSize: '13px',
    color: '#1a1107',
  },
  cartQty: {
    fontSize: '12px',
    color: '#888',
  },
  cartPrice: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#1a1107',
  },
  cartTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0 8px',
    fontSize: '14px',
    color: '#1a1107',
  },
  orderMsg: {
    fontSize: '13px',
    color: '#2d6a4f',
    textAlign: 'center',
    margin: '8px 0',
  },
  orderBtn: {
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
}