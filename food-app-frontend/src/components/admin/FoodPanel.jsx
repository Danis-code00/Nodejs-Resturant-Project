import { useEffect, useState } from 'react'
import { getAllFood, createFood, updateFood, deleteFood, getAllRestaurants } from '../../api'
import s from './adminStyles'

export default function FoodPanel() {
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
