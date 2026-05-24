import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Plus, X, Users as UsersIcon, Edit2, Trash2, ArrowRightLeft, Combine, MapPin, Calendar, Clock } from 'lucide-react';

export default function Tables({ setActivePage }) {
  const { state, dispatch } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(null);
  const [showMove, setShowMove] = useState(null);
  const [showMerge, setShowMerge] = useState(null);
  const [showReserve, setShowReserve] = useState(null);
  const [filter, setFilter] = useState('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [form, setForm] = useState({ name: '', capacity: 4, zone: 'İç Mekan' });
  const [resForm, setResForm] = useState({ customerName: '', phone: '', date: '', time: '', guests: 2, note: '' });

  const statusLabels = { empty: 'Boş', occupied: 'Dolu', reserved: 'Rezerve', bill: 'Hesap Bekliyor' };
  const zones = [...new Set(state.tables.map(t => t.zone))];
  const cur = state.settings.currency;

  const filtered = state.tables.filter(t => {
    const matchStatus = filter === 'all' || t.status === filter;
    const matchZone = zoneFilter === 'all' || t.zone === zoneFilter;
    return matchStatus && matchZone;
  });

  const handleTableClick = (table) => {
    if (table.status === 'empty' || table.status === 'occupied') {
      window._selectedTable = table.id;
      setActivePage('pos');
    }
  };

  const getElapsedTime = (st) => {
    if (!st) return '';
    const diff = Math.floor((Date.now() - new Date(st).getTime()) / 60000);
    return diff < 60 ? `${diff} dk` : `${Math.floor(diff / 60)} sa ${diff % 60} dk`;
  };

  const getOrderTotal = (t) => t.order ? t.order.items.reduce((s, i) => (i.price + (i.extrasTotal || 0)) * i.qty + s, 0) : 0;

  const handleAdd = () => { dispatch({ type: 'ADD_TABLE', payload: form }); setShowAdd(false); };
  const handleEdit = () => { dispatch({ type: 'UPDATE_TABLE', payload: { id: showEdit.id, ...form } }); setShowEdit(null); };
  const handleMove = (toId) => { dispatch({ type: 'MOVE_TABLE', payload: { fromId: showMove.id, toId } }); setShowMove(null); };
  const handleMerge = (targetId) => { dispatch({ type: 'MERGE_TABLES', payload: { sourceId: showMerge.id, targetId } }); setShowMerge(null); };

  const handleReserve = () => {
    dispatch({ type: 'SET_TABLE_STATUS', payload: { tableId: showReserve.id, status: 'reserved' } });
    // Store reservation info
    const reservations = JSON.parse(localStorage.getItem('restopos_reservations') || '[]');
    reservations.push({ ...resForm, tableId: showReserve.id, tableName: showReserve.name, id: Date.now() });
    localStorage.setItem('restopos_reservations', JSON.stringify(reservations));
    setShowReserve(null);
    setResForm({ customerName: '', phone: '', date: '', time: '', guests: 2, note: '' });
  };

  const reservations = JSON.parse(localStorage.getItem('restopos_reservations') || '[]');
  const getReservation = (tableId) => reservations.find(r => r.tableId === tableId);

  const cancelReservation = (tableId) => {
    dispatch({ type: 'SET_TABLE_STATUS', payload: { tableId, status: 'empty' } });
    const updated = reservations.filter(r => r.tableId !== tableId);
    localStorage.setItem('restopos_reservations', JSON.stringify(updated));
  };

  const counts = { all: state.tables.length, empty: state.tables.filter(t => t.status === 'empty').length, occupied: state.tables.filter(t => t.status === 'occupied').length, reserved: state.tables.filter(t => t.status === 'reserved').length };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {Object.entries({ all: 'Tümü', empty: 'Boş', occupied: 'Dolu', reserved: 'Rezerve' }).map(([k, v]) => (
            <button key={k} className={`pos-cat-btn ${filter === k ? 'active' : ''}`} onClick={() => setFilter(k)}>{v} ({counts[k] || 0})</button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => { setForm({ name: '', capacity: 4, zone: 'İç Mekan' }); setShowAdd(true); }}><Plus size={16}/> Masa Ekle</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`pos-cat-btn ${zoneFilter === 'all' ? 'active' : ''}`} onClick={() => setZoneFilter('all')}><MapPin size={14}/> Tüm Bölgeler</button>
        {zones.map(z => <button key={z} className={`pos-cat-btn ${zoneFilter === z ? 'active' : ''}`} onClick={() => setZoneFilter(z)}>{z}</button>)}
      </div>

      <div className="table-grid">
        {filtered.map(table => {
          const res = getReservation(table.id);
          return (
            <div key={table.id} className={`table-item ${table.status}`} onClick={() => handleTableClick(table)}>
              <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 3 }}>
                <button className="btn btn-ghost btn-sm btn-icon" style={{ width: 22, height: 22 }}
                  onClick={e => { e.stopPropagation(); setShowEdit(table); setForm({ name: table.name, capacity: table.capacity, zone: table.zone }); }}><Edit2 size={11}/></button>
                {table.status === 'empty' && <button className="btn btn-ghost btn-sm btn-icon" style={{ width: 22, height: 22 }} title="Rezerve Et"
                  onClick={e => { e.stopPropagation(); setShowReserve(table); }}><Calendar size={11}/></button>}
                {table.status === 'occupied' && (
                  <>
                    <button className="btn btn-ghost btn-sm btn-icon" style={{ width: 22, height: 22 }}
                      onClick={e => { e.stopPropagation(); setShowMove(table); }}><ArrowRightLeft size={11}/></button>
                    <button className="btn btn-ghost btn-sm btn-icon" style={{ width: 22, height: 22 }}
                      onClick={e => { e.stopPropagation(); setShowMerge(table); }}><Combine size={11}/></button>
                  </>
                )}
                {table.status === 'reserved' && <button className="btn btn-ghost btn-sm btn-icon" style={{ width: 22, height: 22, color: 'var(--danger)' }}
                  onClick={e => { e.stopPropagation(); cancelReservation(table.id); }}><X size={11}/></button>}
              </div>
              <div className="table-number">{table.id}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>{table.name}</div>
              <div className="table-status">{statusLabels[table.status]}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}><UsersIcon size={11} style={{ verticalAlign: -2 }}/> {table.capacity} • {table.zone}</div>
              {table.status === 'occupied' && <>
                <div className="table-amount">{cur}{getOrderTotal(table).toLocaleString('tr-TR')}</div>
                <div className="table-time">{getElapsedTime(table.startTime)}</div>
              </>}
              {table.status === 'reserved' && res && (
                <div style={{ marginTop: 6, fontSize: 11 }}>
                  <div style={{ fontWeight: 600 }}>{res.customerName}</div>
                  <div style={{ color: 'var(--text-muted)' }}>{res.date} {res.time} • {res.guests} kişi</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>➕ Yeni Masa</h3><button className="modal-close" onClick={() => setShowAdd(false)}><X size={18}/></button></div>
            <div className="form-group"><label className="form-label">Masa Adı</label><input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Otomatik" /></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Kapasite</label><select className="select" value={form.capacity} onChange={e => setForm({...form, capacity: Number(e.target.value)})}>{[1,2,3,4,5,6,8,10,12,16,20].map(n => <option key={n} value={n}>{n} Kişi</option>)}</select></div>
              <div className="form-group"><label className="form-label">Bölge</label><select className="select" value={form.zone} onChange={e => setForm({...form, zone: e.target.value})}><option>İç Mekan</option><option>Dış Mekan</option><option>VIP</option><option>Teras</option><option>Bahçe</option></select></div>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setShowAdd(false)}>İptal</button><button className="btn btn-primary" onClick={handleAdd}>Ekle</button></div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEdit && (
        <div className="modal-overlay" onClick={() => setShowEdit(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>✏️ Masa Düzenle</h3><button className="modal-close" onClick={() => setShowEdit(null)}><X size={18}/></button></div>
            <div className="form-group"><label className="form-label">Ad</label><input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Kapasite</label><select className="select" value={form.capacity} onChange={e => setForm({...form, capacity: Number(e.target.value)})}>{[1,2,3,4,5,6,8,10,12,16,20].map(n => <option key={n} value={n}>{n} Kişi</option>)}</select></div>
              <div className="form-group"><label className="form-label">Bölge</label><select className="select" value={form.zone} onChange={e => setForm({...form, zone: e.target.value})}><option>İç Mekan</option><option>Dış Mekan</option><option>VIP</option><option>Teras</option><option>Bahçe</option></select></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-danger" onClick={() => { dispatch({ type: 'REMOVE_TABLE', payload: showEdit.id }); setShowEdit(null); }}><Trash2 size={14}/> Sil</button>
              <button className="btn btn-primary" onClick={handleEdit}>Kaydet</button>
            </div>
          </div>
        </div>
      )}

      {/* Reservation Modal */}
      {showReserve && (
        <div className="modal-overlay" onClick={() => setShowReserve(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>📅 {showReserve.name} — Rezervasyon</h3><button className="modal-close" onClick={() => setShowReserve(null)}><X size={18}/></button></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Müşteri Adı *</label><input className="input" value={resForm.customerName} onChange={e => setResForm({...resForm, customerName: e.target.value})} /></div>
              <div className="form-group"><label className="form-label">Telefon</label><input className="input" value={resForm.phone} onChange={e => setResForm({...resForm, phone: e.target.value})} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Tarih *</label><input className="input" type="date" value={resForm.date} onChange={e => setResForm({...resForm, date: e.target.value})} /></div>
              <div className="form-group"><label className="form-label">Saat *</label><input className="input" type="time" value={resForm.time} onChange={e => setResForm({...resForm, time: e.target.value})} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Kişi Sayısı</label><input className="input" type="number" value={resForm.guests} onChange={e => setResForm({...resForm, guests: Number(e.target.value)})} /></div>
              <div className="form-group"><label className="form-label">Not</label><input className="input" value={resForm.note} onChange={e => setResForm({...resForm, note: e.target.value})} placeholder="Doğum günü vb." /></div>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setShowReserve(null)}>İptal</button><button className="btn btn-primary" onClick={handleReserve} disabled={!resForm.customerName || !resForm.date || !resForm.time}>Rezerve Et</button></div>
          </div>
        </div>
      )}

      {/* Move Modal */}
      {showMove && (
        <div className="modal-overlay" onClick={() => setShowMove(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>↔️ {showMove.name} — Taşı</h3><button className="modal-close" onClick={() => setShowMove(null)}><X size={18}/></button></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>Boş masa seçin:</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {state.tables.filter(t => t.status === 'empty').map(t => <button key={t.id} className="btn btn-ghost" style={{ justifyContent: 'center' }} onClick={() => handleMove(t.id)}>{t.name}</button>)}
            </div>
          </div>
        </div>
      )}

      {/* Merge Modal */}
      {showMerge && (
        <div className="modal-overlay" onClick={() => setShowMerge(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>🔗 {showMerge.name} — Birleştir</h3><button className="modal-close" onClick={() => setShowMerge(null)}><X size={18}/></button></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>Hedef masa seçin:</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {state.tables.filter(t => t.id !== showMerge.id && (t.status === 'empty' || t.status === 'occupied')).map(t => <button key={t.id} className="btn btn-ghost" style={{ justifyContent: 'center' }} onClick={() => handleMerge(t.id)}>{t.name} {t.status === 'occupied' ? '🔴' : '🟢'}</button>)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
