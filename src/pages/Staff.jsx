import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Plus, X, Edit2, Trash2, Shield, ShieldCheck } from 'lucide-react';

const roleLabels = { admin: 'Yönetici', kasiyer: 'Kasiyer', garson: 'Garson', mutfak: 'Mutfak' };
const roleBadge = { admin: 'badge-danger', kasiyer: 'badge-info', garson: 'badge-success', mutfak: 'badge-warning' };

export default function Staff() {
  const { state, dispatch } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editStaff, setEditStaff] = useState(null);
  const [form, setForm] = useState({ name: '', role: 'garson', pin: '', active: true });

  const openNew = () => { setEditStaff(null); setForm({ name: '', role: 'garson', pin: '', active: true }); setShowAdd(true); };
  const openEdit = (s) => { setEditStaff(s); setForm({ name: s.name, role: s.role, pin: s.pin, active: s.active }); setShowAdd(true); };

  const handleSave = () => {
    if (!form.name || !form.pin) return;
    if (editStaff) dispatch({ type: 'UPDATE_STAFF', payload: { ...editStaff, ...form } });
    else dispatch({ type: 'ADD_STAFF', payload: form });
    setShowAdd(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontSize: 16 }}>Toplam {state.staff.length} personel</h3>
        <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Personel Ekle</button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead><tr><th>Ad Soyad</th><th>Rol</th><th>PIN</th><th>Durum</th><th>İşlemler</th></tr></thead>
            <tbody>
              {state.staff.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: 'linear-gradient(135deg, var(--accent), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>{s.name.charAt(0)}</div>
                      {s.name}
                    </div>
                  </td>
                  <td><span className={`badge-status ${roleBadge[s.role]}`}>{s.role === 'admin' ? <ShieldCheck size={12} /> : <Shield size={12} />} {roleLabels[s.role]}</span></td>
                  <td style={{ fontFamily: 'monospace', letterSpacing: 2 }}>{'••••'}</td>
                  <td><span className={`badge-status ${s.active ? 'badge-success' : 'badge-danger'}`}>{s.active ? 'Aktif' : 'Pasif'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openEdit(s)}><Edit2 size={14} /></button>
                      <button className="btn btn-ghost btn-sm btn-icon" style={{ color: 'var(--danger)' }} onClick={() => dispatch({ type: 'DELETE_STAFF', payload: s.id })}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editStaff ? '✏️ Personel Düzenle' : '➕ Yeni Personel'}</h3>
              <button className="modal-close" onClick={() => setShowAdd(false)}><X size={18} /></button>
            </div>
            <div className="form-group">
              <label className="form-label">Ad Soyad</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Rol</label>
              <select className="select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="admin">Yönetici</option>
                <option value="kasiyer">Kasiyer</option>
                <option value="garson">Garson</option>
                <option value="mutfak">Mutfak</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">PIN Kodu</label>
              <input className="input" type="password" maxLength={4} value={form.pin} onChange={e => setForm({ ...form, pin: e.target.value })} placeholder="4 haneli PIN" />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>İptal</button>
              <button className="btn btn-primary" onClick={handleSave}>{editStaff ? 'Güncelle' : 'Ekle'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
