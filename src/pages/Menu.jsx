import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Plus, X, Edit2, Trash2, Search, Package, Tag } from 'lucide-react';

export default function Menu() {
  const { state, dispatch } = useStore();
  const [tab, setTab] = useState('products');
  const [showModal, setShowModal] = useState(null); // 'product' | 'category' | 'extra'
  const [editItem, setEditItem] = useState(null);
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({});

  const cur = state.settings.currency;

  const filtered = state.products.filter(p => {
    const matchCat = selectedCat === 'all' || p.categoryId === selectedCat;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // Product
  const openProduct = (p) => {
    setEditItem(p || null);
    setForm(p ? { name: p.name, price: p.price, categoryId: p.categoryId, emoji: p.emoji }
      : { name: '', price: '', categoryId: state.categories[0]?.id || 1, emoji: '🍽️' });
    setShowModal('product');
  };
  const saveProduct = () => {
    if (!form.name || !form.price) return;
    if (editItem) dispatch({ type: 'UPDATE_PRODUCT', payload: { ...editItem, ...form, price: Number(form.price) } });
    else dispatch({ type: 'ADD_PRODUCT', payload: { ...form, price: Number(form.price) } });
    setShowModal(null);
  };

  // Category
  const openCategory = (c) => {
    setEditItem(c || null);
    setForm(c ? { name: c.name, emoji: c.emoji, color: c.color || '#6366f1' }
      : { name: '', emoji: '🍽️', color: '#6366f1' });
    setShowModal('category');
  };
  const saveCategory = () => {
    if (!form.name) return;
    if (editItem) dispatch({ type: 'UPDATE_CATEGORY', payload: { ...editItem, ...form } });
    else dispatch({ type: 'ADD_CATEGORY', payload: form });
    setShowModal(null);
  };

  // Extra
  const openExtra = (e) => {
    setEditItem(e || null);
    setForm(e ? { name: e.name, price: e.price, categoryIds: e.categoryIds }
      : { name: '', price: '', categoryIds: [] });
    setShowModal('extra');
  };
  const saveExtra = () => {
    if (!form.name || !form.price) return;
    if (editItem) dispatch({ type: 'UPDATE_EXTRA', payload: { ...editItem, ...form, price: Number(form.price) } });
    else dispatch({ type: 'ADD_EXTRA', payload: { ...form, price: Number(form.price) } });
    setShowModal(null);
  };

  const toggleCatId = (catId) => {
    setForm(f => ({
      ...f,
      categoryIds: f.categoryIds.includes(catId) ? f.categoryIds.filter(c => c !== catId) : [...f.categoryIds, catId]
    }));
  };

  return (
    <div>
      <div className="tabs">
        <button className={`tab ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>🍽️ Ürünler ({state.products.length})</button>
        <button className={`tab ${tab === 'categories' ? 'active' : ''}`} onClick={() => setTab('categories')}>📂 Kategoriler ({state.categories.length})</button>
        <button className={`tab ${tab === 'extras' ? 'active' : ''}`} onClick={() => setTab('extras')}>🧩 Ekstralar ({state.extras.length})</button>
      </div>

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button className={`pos-cat-btn ${selectedCat === 'all' ? 'active' : ''}`} onClick={() => setSelectedCat('all')}>Tümü</button>
              {state.categories.map(cat => (
                <button key={cat.id} className={`pos-cat-btn ${selectedCat === cat.id ? 'active' : ''}`} onClick={() => setSelectedCat(cat.id)}>
                  {cat.emoji} {cat.name}
                </button>
              ))}
            </div>
            <button className="btn btn-primary" onClick={() => openProduct(null)}><Plus size={16} /> Ürün Ekle</button>
          </div>
          <div className="search-box" style={{ marginBottom: 16 }}>
            <Search /><input className="input" placeholder="Ürün ara..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="card">
            <div className="table-container">
              <table>
                <thead><tr><th></th><th>Ürün</th><th>Kategori</th><th>Fiyat</th><th>Ekstralar</th><th>İşlem</th></tr></thead>
                <tbody>
                  {filtered.map(p => {
                    const cat = state.categories.find(c => c.id === p.categoryId);
                    const extrasCount = state.extras.filter(e => e.categoryIds.includes(p.categoryId)).length;
                    return (
                      <tr key={p.id}>
                        <td style={{ fontSize: 24 }}>{p.emoji}</td>
                        <td style={{ fontWeight: 600 }}>{p.name}</td>
                        <td><span className="badge-status badge-purple">{cat?.emoji} {cat?.name}</span></td>
                        <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{cur}{p.price}</td>
                        <td><span className="badge-status badge-info">{extrasCount} ekstra</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openProduct(p)}><Edit2 size={14} /></button>
                            <button className="btn btn-ghost btn-sm btn-icon" style={{ color: 'var(--danger)' }} onClick={() => dispatch({ type: 'DELETE_PRODUCT', payload: p.id })}><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* CATEGORIES TAB */}
      {tab === 'categories' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn btn-primary" onClick={() => openCategory(null)}><Plus size={16} /> Kategori Ekle</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {state.categories.map(cat => (
              <div key={cat.id} className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>{cat.emoji}</div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{cat.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                  {state.products.filter(p => p.categoryId === cat.id).length} ürün
                </div>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => openCategory(cat)}><Edit2 size={14} /> Düzenle</button>
                  <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => dispatch({ type: 'DELETE_CATEGORY', payload: cat.id })}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* EXTRAS TAB */}
      {tab === 'extras' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Ürünlere eklenebilecek ekstra seçenekler (karamel şurup, ekstra peynir vb.)</p>
            <button className="btn btn-primary" onClick={() => openExtra(null)}><Plus size={16} /> Ekstra Ekle</button>
          </div>
          <div className="card">
            <div className="table-container">
              <table>
                <thead><tr><th>Ekstra Adı</th><th>Fiyat</th><th>Geçerli Kategoriler</th><th>İşlem</th></tr></thead>
                <tbody>
                  {state.extras.map(ext => (
                    <tr key={ext.id}>
                      <td style={{ fontWeight: 600 }}>🧩 {ext.name}</td>
                      <td style={{ fontWeight: 700, color: 'var(--warning)' }}>+{cur}{ext.price}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {ext.categoryIds.map(cid => {
                            const cat = state.categories.find(c => c.id === cid);
                            return cat ? <span key={cid} className="badge-status badge-purple" style={{ fontSize: 11 }}>{cat.emoji} {cat.name}</span> : null;
                          })}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openExtra(ext)}><Edit2 size={14} /></button>
                          <button className="btn btn-ghost btn-sm btn-icon" style={{ color: 'var(--danger)' }} onClick={() => dispatch({ type: 'DELETE_EXTRA', payload: ext.id })}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* PRODUCT MODAL */}
      {showModal === 'product' && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{editItem ? '✏️ Ürün Düzenle' : '➕ Yeni Ürün'}</h3><button className="modal-close" onClick={() => setShowModal(null)}><X size={18} /></button></div>
            <div className="form-group"><label className="form-label">Ürün Adı</label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Örn: Latte" /></div>
            <div className="form-group"><label className="form-label">Fiyat ({cur})</label><input className="input" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Kategori</label><select className="select" value={form.categoryId} onChange={e => setForm({ ...form, categoryId: Number(e.target.value) })}>{state.categories.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Emoji</label><input className="input" value={form.emoji} onChange={e => setForm({ ...form, emoji: e.target.value })} /></div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setShowModal(null)}>İptal</button><button className="btn btn-primary" onClick={saveProduct}>{editItem ? 'Güncelle' : 'Ekle'}</button></div>
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {showModal === 'category' && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{editItem ? '✏️ Kategori Düzenle' : '➕ Yeni Kategori'}</h3><button className="modal-close" onClick={() => setShowModal(null)}><X size={18} /></button></div>
            <div className="form-group"><label className="form-label">Kategori Adı</label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Emoji</label><input className="input" value={form.emoji} onChange={e => setForm({ ...form, emoji: e.target.value })} /></div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setShowModal(null)}>İptal</button><button className="btn btn-primary" onClick={saveCategory}>{editItem ? 'Güncelle' : 'Ekle'}</button></div>
          </div>
        </div>
      )}

      {/* EXTRA MODAL */}
      {showModal === 'extra' && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{editItem ? '✏️ Ekstra Düzenle' : '➕ Yeni Ekstra'}</h3><button className="modal-close" onClick={() => setShowModal(null)}><X size={18} /></button></div>
            <div className="form-group"><label className="form-label">Ekstra Adı</label><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Örn: Karamel Şurup" /></div>
            <div className="form-group"><label className="form-label">Fiyat ({cur})</label><input className="input" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></div>
            <div className="form-group">
              <label className="form-label">Geçerli Kategoriler (bu ekstra hangi kategorilerde gösterilsin)</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {state.categories.map(cat => (
                  <div key={cat.id} onClick={() => toggleCatId(cat.id)} style={{
                    padding: '8px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                    border: `2px solid ${form.categoryIds?.includes(cat.id) ? 'var(--accent)' : 'var(--border)'}`,
                    background: form.categoryIds?.includes(cat.id) ? 'var(--accent-glow)' : 'var(--bg-card)',
                    fontSize: 13, fontWeight: 600, transition: 'var(--transition)',
                  }}>
                    {cat.emoji} {cat.name}
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setShowModal(null)}>İptal</button><button className="btn btn-primary" onClick={saveExtra}>{editItem ? 'Güncelle' : 'Ekle'}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
