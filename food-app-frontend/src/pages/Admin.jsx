import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getAllRestaurants, createRestaurant, updateRestaurant, deleteRestaurant,
  getAllFood, createFood, updateFood, deleteFood,
  getAllCategories, createCategory, updateCategory, deleteCategory,
  getAllOrders, updateOrderStatus,
} from '../api'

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

//  ORDERS 
const STATUS_OPTIONS = ['preparing', 'prepared', 'on the way', 'delivered']
const STATUS_COLORS = {
  'preparing':  { bg: '#fff7ed', color: '#c2410c' },
  'prepared':    { bg: '#fefce8', color: '#a16207' },
  'on the way': { bg: '#eff6ff', color: '#1d4ed8' },
  'delivered':  { bg: '#f0fdf4', color: '#15803d' },
}

function OrdersPanel() {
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
                {/* Order header */}
                <div style={s.orderHeader}>
                  <div>
                    <p style={s.orderNum}>Order #{order._id.slice(-6).toUpperCase()}</p>
                    <p style={s.orderMeta}>{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <span style={{ ...s.statusBadge, background: sc.bg, color: sc.color }}>
                    {order.status}
                  </span>
                </div>

                {/* Buyer info */}
                {order.buyer && (
                  <div style={s.buyerRow}>
                    <span style={s.buyerLabel}>👤 Buyer:</span>
                    <span style={s.buyerName}>{order.buyer.username}</span>
                    <span style={s.buyerEmail}>{order.buyer.email}</span>
                    {order.buyer.phone && <span style={s.buyerEmail}>📞 {order.buyer.phone}</span>}
                  </div>
                )}

                {/* Food items */}
                <div style={s.foodList}>
                  {order.foods?.map((f, i) => (
                    <div key={i} style={s.foodRow}>
                      <span style={s.foodName}>{f.title}</span>
                      <span style={s.foodPrice}>Rs. {f.price}</span>
                    </div>
                  ))}
                </div>

                {/* Status updater */}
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

//  RESTAURANTS 
const EMPTY_R = { title: '', imageUrl: '', logoUrl: '', times: '', pickup: true, delivery: true, isOpen: true, ratingCount: '' }

function RestaurantsPanel() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState(EMPTY_R)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => {
    setLoading(true)
    getAllRestaurants().then(({ data }) => setList(data?.resturants || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openAdd = () => { setEditItem(null); setForm(EMPTY_R); setShowForm(true); setMsg('') }

  const openEdit = (r) => {
    setEditItem(r)
    setForm({ title: r.title, imageUrl: r.imageUrl || '', logoUrl: r.logoUrl || '', times: r.times || '', pickup: r.pickup, delivery: r.delivery, isOpen: r.isOpen, ratingCount: r.ratingCount || '' })
    setShowForm(true); setMsg('')
  }

  const submit = async () => {
    setSaving(true); setMsg('')
    try {
      const { data } = editItem ? await updateRestaurant(editItem._id, form) : await createRestaurant(form)
      if (data.success) { setMsg(editItem ? 'Restaurant updated!' : 'Restaurant created!'); setShowForm(false); setEditItem(null); load() }
      else setMsg(data.message || 'Failed')
    } catch (err) { setMsg(err?.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this restaurant?')) return
    try { await deleteRestaurant(id); load() }
    catch (err) { alert(err?.response?.data?.message || 'Delete failed') }
  }

  const quickToggle = async (r, field) => {
    try { await updateRestaurant(r._id, { [field]: !r[field] }); load() }
    catch { alert('Update failed') }
  }

  return (
    <div>
      <div style={s.panelHeader}>
        <h2 style={s.panelTitle}>Restaurants ({list.length})</h2>
        <button style={s.addBtn} onClick={openAdd}>+ Add Restaurant</button>
      </div>
      {showForm && (
        <div style={s.formCard}>
          <h3 style={s.formTitle}>{editItem ? `Editing: ${editItem.title}` : 'New Restaurant'}</h3>
          {[['title', 'Title *'], ['imageUrl', 'Cover Image URL'], ['logoUrl', 'Logo URL'], ['times', 'Opening Hours'], ['ratingCount', 'Rating Count']].map(([k, label]) => (
            <div key={k} style={s.field}>
              <label style={s.label}>{label}</label>
              <input style={s.input} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            </div>
          ))}
          <div style={s.checkRow}>
            {[['pickup', 'Pickup'], ['delivery', 'Delivery'], ['isOpen', 'Open Now']].map(([k, label]) => (
              <label key={k} style={s.checkLabel}>
                <input type="checkbox" checked={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} />{label}
              </label>
            ))}
          </div>
          {msg && <p style={s.msg}>{msg}</p>}
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button style={s.saveBtn} onClick={submit} disabled={saving}>{saving ? 'Saving…' : editItem ? 'Update' : 'Create'}</button>
            <button style={s.cancelBtn} onClick={() => { setShowForm(false); setEditItem(null) }}>Cancel</button>
          </div>
        </div>
      )}
      {loading ? <p style={s.dimMsg}>Loading…</p> : (
        <div style={s.listGrid}>
          {list.map((r) => (
            <div key={r._id} style={s.listCard}>
              <img src={r.imageUrl} alt={r.title} style={s.listImg} />
              <div style={s.listBody}>
                <div style={s.listTop}>
                  <img src={r.logoUrl} alt="" style={s.listLogo} />
                  <div><p style={s.listTitle}>{r.title}</p><p style={s.listMeta}>{r.times}</p></div>
                </div>
                <div style={s.listTags}>
                  <button style={{ ...s.toggleBtn, background: r.isOpen ? '#d1fae5' : '#fee2e2', color: r.isOpen ? '#065f46' : '#991b1b' }} onClick={() => quickToggle(r, 'isOpen')}>{r.isOpen ? '✓ Open' : '✗ Closed'}</button>
                  <button style={{ ...s.toggleBtn, background: r.delivery ? '#dbeafe' : '#f3f4f6', color: r.delivery ? '#1e40af' : '#9ca3af' }} onClick={() => quickToggle(r, 'delivery')}>🛵 {r.delivery ? 'On' : 'Off'}</button>
                  <button style={{ ...s.toggleBtn, background: r.pickup ? '#dbeafe' : '#f3f4f6', color: r.pickup ? '#1e40af' : '#9ca3af' }} onClick={() => quickToggle(r, 'pickup')}>🏃 {r.pickup ? 'On' : 'Off'}</button>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <button style={s.editBtn} onClick={() => openEdit(r)}>Edit</button>
                <button style={s.deleteBtn} onClick={() => remove(r._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

//  FOOD ITEMS 
function FoodPanel() {
  const [list, setList] = useState([])
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({ title: '', description: '', price: '', imageUrl: '', category: '', resturant: '', isAvailable: true })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([getAllFood(), getAllRestaurants()])
      .then(([fRes, rRes]) => { setList(fRes.data?.food || []); setRestaurants(rRes.data?.resturants || []) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openAdd = () => { setEditItem(null); setForm({ title: '', description: '', price: '', imageUrl: '', category: '', resturant: '', isAvailable: true }); setShowForm(true); setMsg('') }
  const openEdit = (food) => { setEditItem(food); setForm({ title: food.title, description: food.description, price: food.price, imageUrl: food.imageUrl, category: food.category || '', resturant: food.resturant || '', isAvailable: food.isAvailable }); setShowForm(true); setMsg('') }

  const submit = async () => {
    setSaving(true); setMsg('')
    try {
      const payload = { ...form, price: Number(form.price) }
      const { data } = editItem ? await updateFood(editItem._id, payload) : await createFood(payload)
      if (data.success) { setMsg(editItem ? 'Food updated!' : 'Food created!'); setShowForm(false); setEditItem(null); load() }
      else setMsg(data.message || 'Failed')
    } catch (err) { setMsg(err?.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this food item?')) return
    try { await deleteFood(id); load() }
    catch (err) { alert(err?.response?.data?.message || 'Delete failed') }
  }

  return (
    <div>
      <div style={s.panelHeader}>
        <h2 style={s.panelTitle}>Food Items ({list.length})</h2>
        <button style={s.addBtn} onClick={openAdd}>+ Add Food</button>
      </div>
      {showForm && (
        <div style={s.formCard}>
          <h3 style={s.formTitle}>{editItem ? 'Edit Food Item' : 'New Food Item'}</h3>
          {[['title', 'Title *'], ['description', 'Description *'], ['imageUrl', 'Image URL'], ['category', 'Category']].map(([k, label]) => (
            <div key={k} style={s.field}><label style={s.label}>{label}</label><input style={s.input} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></div>
          ))}
          <div style={s.field}>
            <label style={s.label}>Price (Rs.) *</label>
            <input style={s.input} type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Restaurant</label>
            <select style={s.input} value={form.resturant} onChange={(e) => setForm({ ...form, resturant: e.target.value })}>
              <option value="">-- Select Restaurant --</option>
              {restaurants.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
            </select>
          </div>
          <label style={s.checkLabel}><input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} />Available</label>
          {msg && <p style={s.msg}>{msg}</p>}
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button style={s.saveBtn} onClick={submit} disabled={saving}>{saving ? 'Saving…' : editItem ? 'Update' : 'Create'}</button>
            <button style={s.cancelBtn} onClick={() => { setShowForm(false); setEditItem(null) }}>Cancel</button>
          </div>
        </div>
      )}
      {loading ? <p style={s.dimMsg}>Loading…</p> : (
        <div style={s.listGrid}>
          {list.map((food) => (
            <div key={food._id} style={s.listCard}>
              <img src={food.imageUrl} alt={food.title} style={s.listImg} />
              <div style={s.listBody}>
                <p style={s.listTitle}>{food.title}</p>
                <p style={s.listMeta}>{food.description}</p>
                <p style={{ ...s.listMeta, fontWeight: '700', color: '#ba7517' }}>Rs. {food.price}</p>
                <span style={{ ...s.listBadge, background: food.isAvailable ? '#d1fae5' : '#fee2e2', color: food.isAvailable ? '#065f46' : '#991b1b' }}>{food.isAvailable ? 'Available' : 'Unavailable'}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <button style={s.editBtn} onClick={() => openEdit(food)}>Edit</button>
                <button style={s.deleteBtn} onClick={() => remove(food._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

//  CATEGORIES 
function CategoriesPanel() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({ title: '', imageUrl: '' })
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => { setLoading(true); getAllCategories().then(({ data }) => setList(data?.categories || [])).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  const openAdd = () => { setEditItem(null); setForm({ title: '', imageUrl: '' }); setShowForm(true); setMsg('') }
  const openEdit = (cat) => { setEditItem(cat); setForm({ title: cat.title, imageUrl: cat.imageUrl || '' }); setShowForm(true); setMsg('') }

  const submit = async () => {
    setSaving(true); setMsg('')
    try {
      const { data } = editItem ? await updateCategory(editItem._id, form) : await createCategory(form)
      if (data.success) { setMsg(editItem ? 'Updated!' : 'Created!'); setShowForm(false); setEditItem(null); load() }
      else setMsg(data.message || 'Failed')
    } catch (err) { setMsg(err?.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this category?')) return
    try { await deleteCategory(id); load() }
    catch (err) { alert(err?.response?.data?.message || 'Delete failed') }
  }

  return (
    <div>
      <div style={s.panelHeader}>
        <h2 style={s.panelTitle}>Categories ({list.length})</h2>
        <button style={s.addBtn} onClick={openAdd}>+ Add Category</button>
      </div>
      {showForm && (
        <div style={s.formCard}>
          <h3 style={s.formTitle}>{editItem ? 'Edit Category' : 'New Category'}</h3>
          {[['title', 'Title *'], ['imageUrl', 'Image URL']].map(([k, label]) => (
            <div key={k} style={s.field}><label style={s.label}>{label}</label><input style={s.input} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></div>
          ))}
          {msg && <p style={s.msg}>{msg}</p>}
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button style={s.saveBtn} onClick={submit} disabled={saving}>{saving ? 'Saving…' : editItem ? 'Update' : 'Create'}</button>
            <button style={s.cancelBtn} onClick={() => { setShowForm(false); setEditItem(null) }}>Cancel</button>
          </div>
        </div>
      )}
      {loading ? <p style={s.dimMsg}>Loading…</p> : (
        <div style={s.catGrid}>
          {list.map((cat) => (
            <div key={cat._id} style={s.catCard}>
              {cat.imageUrl && <img src={cat.imageUrl} alt={cat.title} style={s.catImg} />}
              <p style={s.catTitle}>{cat.title}</p>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button style={s.editBtn} onClick={() => openEdit(cat)}>Edit</button>
                <button style={s.deleteBtn} onClick={() => remove(cat._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

//  STYLES 
const s = {
  page: { minHeight: '100vh', background: '#f5f0e8', fontFamily: 'sans-serif' },
  nav: { background: '#1a1107', padding: '0 2rem', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  navLogo: { color: '#f5e6c8', fontSize: '18px', fontWeight: '600' },
  navBtn: { background: 'none', border: '1px solid #5c3d10', color: '#9e7c4a', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  tabs: { display: 'flex', background: '#fff', borderBottom: '1px solid #e5d9c5', padding: '0 2rem', overflowX: 'auto' },
  tab: { padding: '14px 22px', background: 'none', border: 'none', borderBottom: '2px solid transparent', cursor: 'pointer', fontSize: '14px', color: '#888', fontWeight: '500', whiteSpace: 'nowrap' },
  activeTab: { color: '#1a1107', borderBottom: '2px solid #ba7517' },
  body: { maxWidth: '1000px', margin: '0 auto', padding: '2rem' },
  panelHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' },
  panelTitle: { fontFamily: 'Georgia,serif', fontSize: '20px', fontWeight: '500', color: '#1a1107', margin: 0 },
  addBtn: { background: '#1a1107', color: '#f5e6c8', border: 'none', borderRadius: '8px', padding: '9px 18px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  formCard: { background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
  formTitle: { fontSize: '15px', fontWeight: '700', color: '#1a1107', margin: '0 0 1rem' },
  field: { marginBottom: '12px' },
  label: { display: 'block', fontSize: '11px', fontWeight: '600', color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '5px' },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #e5d9c5', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#faf8f4', color: '#1a1107', boxSizing: 'border-box' },
  checkRow: { display: 'flex', gap: '18px', marginBottom: '12px' },
  checkLabel: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#444', cursor: 'pointer' },
  msg: { fontSize: '13px', color: '#2d6a4f', margin: '8px 0' },
  saveBtn: { background: '#1a1107', color: '#f5e6c8', border: 'none', borderRadius: '8px', padding: '10px 22px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  cancelBtn: { background: 'none', color: '#888', border: '1px solid #ddd', borderRadius: '8px', padding: '10px 18px', fontSize: '13px', cursor: 'pointer' },
  dimMsg: { color: '#aaa', fontSize: '14px', textAlign: 'center', marginTop: '2rem' },
  listGrid: { display: 'flex', flexDirection: 'column', gap: '10px' },
  listCard: { background: '#fff', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '14px', padding: '12px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  listImg: { width: '80px', height: '60px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 },
  listBody: { flex: 1 },
  listTop: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' },
  listLogo: { width: '32px', height: '32px', borderRadius: '6px', objectFit: 'cover' },
  listTitle: { fontSize: '14px', fontWeight: '600', color: '#1a1107', margin: '0 0 2px' },
  listMeta: { fontSize: '12px', color: '#888', margin: '0 0 4px' },
  listTags: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  listBadge: { fontSize: '11px', padding: '2px 8px', borderRadius: '20px', background: '#f5e6c8', color: '#ba7517', fontWeight: '500' },
  toggleBtn: { fontSize: '11px', padding: '3px 10px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: '600' },
  editBtn: { background: '#f5e6c8', color: '#ba7517', border: 'none', borderRadius: '6px', padding: '6px 14px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  deleteBtn: { background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '6px', padding: '6px 14px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  catGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' },
  catCard: { background: '#fff', borderRadius: '12px', padding: '1rem', textAlign: 'center', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  catImg: { width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', marginBottom: '8px' },
  catTitle: { fontSize: '14px', fontWeight: '600', color: '#1a1107', margin: '0 0 10px' },
  // order styles
  orderCard: { background: '#fff', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', marginBottom: '10px' },
  orderHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' },
  orderNum: { fontSize: '14px', fontWeight: '700', color: '#1a1107', margin: '0 0 2px' },
  orderMeta: { fontSize: '11px', color: '#aaa', margin: 0 },
  statusBadge: { fontSize: '11px', fontWeight: '700', padding: '4px 12px', borderRadius: '20px' },
  buyerRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' },
  buyerLabel: { fontSize: '12px', color: '#888' },
  buyerName: { fontSize: '13px', fontWeight: '600', color: '#1a1107' },
  buyerEmail: { fontSize: '12px', color: '#888' },
  foodList: { background: '#faf8f4', borderRadius: '8px', padding: '10px', marginBottom: '12px' },
  foodRow: { display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #f0e8d8' },
  foodName: { fontSize: '13px', color: '#1a1107' },
  foodPrice: { fontSize: '13px', fontWeight: '600', color: '#ba7517' },
  statusRow: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  statusLabel: { fontSize: '12px', color: '#888', fontWeight: '600' },
  statusBtns: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  statusBtn: { fontSize: '11px', padding: '5px 12px', borderRadius: '6px', border: '1px solid #e5d9c5', background: '#fff', color: '#444', cursor: 'pointer', fontWeight: '500' },
}