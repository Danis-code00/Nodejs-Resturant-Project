import { useEffect, useState } from 'react'
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '../../api'
import s from './adminStyles'

export default function CategoriesPanel() {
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
