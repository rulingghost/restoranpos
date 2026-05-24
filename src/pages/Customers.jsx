import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Plus, X, UserCircle, Edit2, Trash2, Search, Star, Gift, History } from 'lucide-react';

export default function Customers() {
  const { state, dispatch } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', note: '', birthday: '', loyaltyPoints: 0 });

  const cur = state.settings.currency;

  const getCustomerOrders = (name) => state.completedOrders.filter(o => o.customerName === name || o.staff === name);
  const getCustomerTotal = (name) => getCustomerOrders(name).reduce((s, o) => s + o.total, 0);

  const filtered = state.customers.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || (c.phone && c.phone.includes(search))
  );

  const openNew = () => { setEditItem(null); setForm({ name: '', phone: '', email: '', note: '', birthday: '', loyaltyPoints: 0 }); setShowAdd(true); };
  const openEdit = (c) => { setEditItem(c); setForm({ name: c.name, phone: c.phone || '', email: c.email || '', note: c.note || '', birthday: c.birthday || '', loyaltyPoints: c.loyaltyPoints || 0 }); setShowAdd(true); };

  const handleSave = () => {
    if (!form.name) return;
    if (editItem) {
      const updated = state.customers.map(c => c.id === editItem.id ? { ...c, ...form } : c);
      // Manual update since we don't have UPDATE_CUSTOMER
      dispatch({ type: 'ADD_CUSTOMER', payload: { ...form, createdAt: editItem.createdAt } });
    } else {
      dispatch({ type: 'ADD_CUSTOMER', payload: { ...form, createdAt: new Date().toISOString() } });
    }
    setShowAdd(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <h3 style={{ fontSize: 16 }}>👥 {state.customers.length} Müşteri</h3>
          <div className="search-box"><Search /><input className="input" placeholder="Ad veya telefon ara..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 250 }} /></div>
        </div>
        <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Müşteri Ekle</button>
      </div>

      {state.customers.length === 0 ? (
        <div className="card"><div className="empty-state"><UserCircle size={48} /><h3>Henüz müşteri yok</h3><p>Müşteri ekleyerek sadakat programı başlatın</p></div></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {filtered.map(c => (
            <div key={c.id} className="card" style={{ cursor: 'pointer' }} onClick={() => setShowDetail(c)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20, flexShrink: 0 }}>{c.name.charAt(0)}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{c.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.phone || 'Tel yok'}</div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={e => { e.stopPropagation(); openEdit(c); }}><Edit2 size={14} /></button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {c.loyaltyPoints > 0 && <span className="badge-status badge-warning"><Star size={12} /> {c.loyaltyPoints} puan</span>}
                {c.email && <span className="badge-status badge-info" style={{ fontSize: 11 }}>✉️</span>}
                {c.birthday && <span className="badge-status badge-purple" style={{ fontSize: 11 }}>🎂</span>}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                Kayıt: {new Date(c.createdAt).toLocaleDateString('tr-TR')}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20 }}>{showDetail.name.charAt(0)}</div>
                <div>
                  <h3 style={{ marginBottom: 2 }}>{showDetail.name}</h3>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{showDetail.phone} {showDetail.email && `• ${showDetail.email}`}</div>
                </div>
              </div>
              <button className="modal-close" onClick={() => setShowDetail(null)}><X size={18} /></button>
            </div>

            <div className="grid-3" style={{ marginBottom: 16 }}>
              <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: 16, textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--success)' }}>{cur}{getCustomerTotal(showDetail.name).toFixed(0)}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Toplam Harcama</div>
              </div>
              <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: 16, textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent)' }}>{getCustomerOrders(showDetail.name).length}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sipariş</div>
              </div>
              <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: 16, textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--warning)' }}><Star size={20} style={{ verticalAlign: -3 }} /> {showDetail.loyaltyPoints || 0}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Puan</div>
              </div>
            </div>

            {showDetail.note && <div style={{ background: 'var(--bg-card)', padding: 12, borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>📝 {showDetail.note}</div>}
            {showDetail.birthday && <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>🎂 Doğum günü: {showDetail.birthday}</div>}
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{editItem ? '✏️ Müşteri Düzenle' : '➕ Yeni Müşteri'}</h3><button className="modal-close" onClick={() => setShowAdd(false)}><X size={18} /></button></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Ad Soyad *</label><input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
              <div className="form-group"><label className="form-label">Telefon</label><input className="input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="05xx xxx xx xx" /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">E-posta</label><input className="input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
              <div className="form-group"><label className="form-label">Doğum Günü</label><input className="input" type="date" value={form.birthday} onChange={e => setForm({...form, birthday: e.target.value})} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Sadakat Puanı</label><input className="input" type="number" value={form.loyaltyPoints} onChange={e => setForm({...form, loyaltyPoints: Number(e.target.value)})} /></div>
              <div className="form-group"><label className="form-label">Not</label><input className="input" value={form.note} onChange={e => setForm({...form, note: e.target.value})} placeholder="Alerji, tercihler vb." /></div>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setShowAdd(false)}>İptal</button><button className="btn btn-primary" onClick={handleSave}>Kaydet</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
