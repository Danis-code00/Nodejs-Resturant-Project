import { useEffect, useState } from 'react'
import { getAllRestaurants, createRestaurant, updateRestaurant, deleteRestaurant } from '../../api'
import s from './adminStyles'

const EMPTY_R = { title: '', imageUrl: '', logoUrl: '', times: '', pickup: true, delivery: true, isOpen: true, ratingCount: '' }

export default function RestaurantsPanel() {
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
