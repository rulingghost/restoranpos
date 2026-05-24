import { useState, useMemo } from 'react';
import { useStore } from '../store/StoreContext';
import {
  Plus, X, Edit2, Trash2, AlertTriangle, Package,
  TrendingDown, TrendingUp, Search, ArrowDownCircle,
  ArrowUpCircle, ClipboardList, ShoppingCart, CheckCircle2,
  Clock, Filter, RefreshCw
} from 'lucide-react';

const defaultInventory = [
  { id: 1, name: 'Dana Kıyma', unit: 'kg', stock: 25, minStock: 10, price: 350, supplier: 'Et Deposu', category: 'Et Ürünleri' },
  { id: 2, name: 'Tavuk Göğüs', unit: 'kg', stock: 15, minStock: 8, price: 180, supplier: 'Et Deposu', category: 'Et Ürünleri' },
  { id: 3, name: 'Kuzu Pirzola', unit: 'kg', stock: 8, minStock: 5, price: 550, supplier: 'Et Deposu', category: 'Et Ürünleri' },
  { id: 4, name: 'Mozzarella Peyniri', unit: 'kg', stock: 12, minStock: 5, price: 280, supplier: 'Süt Ürünleri AŞ', category: 'Süt Ürünleri' },
  { id: 5, name: 'Pizza Hamuru', unit: 'adet', stock: 50, minStock: 20, price: 15, supplier: 'Fırın Malzemeleri', category: 'Unlu Ürünler' },
  { id: 6, name: 'Domates Sosu', unit: 'lt', stock: 20, minStock: 8, price: 45, supplier: 'Gıda Market', category: 'Soslar' },
  { id: 7, name: 'Makarna', unit: 'kg', stock: 30, minStock: 10, price: 35, supplier: 'Gıda Market', category: 'Kuru Gıda' },
  { id: 8, name: 'Kola (330ml)', unit: 'adet', stock: 120, minStock: 48, price: 12, supplier: 'İçecek Dağıtım', category: 'İçecek' },
  { id: 9, name: 'Ayran (200ml)', unit: 'adet', stock: 80, minStock: 30, price: 8, supplier: 'Süt Ürünleri AŞ', category: 'İçecek' },
  { id: 10, name: 'Kahve Çekirdeği', unit: 'kg', stock: 5, minStock: 3, price: 400, supplier: 'Kahve Dünyası', category: 'İçecek' },
  { id: 11, name: 'Karamel Şurup', unit: 'lt', stock: 3, minStock: 2, price: 120, supplier: 'Kahve Dünyası', category: 'İçecek' },
  { id: 12, name: 'Vanilya Şurup', unit: 'lt', stock: 2, minStock: 2, price: 120, supplier: 'Kahve Dünyası', category: 'İçecek' },
  { id: 13, name: 'Ekmek', unit: 'adet', stock: 40, minStock: 20, price: 8, supplier: 'Fırın Malzemeleri', category: 'Unlu Ürünler' },
  { id: 14, name: 'Patates', unit: 'kg', stock: 50, minStock: 15, price: 25, supplier: 'Sebze Hali', category: 'Sebze Meyve' },
  { id: 15, name: 'Soğan', unit: 'kg', stock: 20, minStock: 10, price: 15, supplier: 'Sebze Hali', category: 'Sebze Meyve' },
];

const CATEGORIES = ['Tümü', 'Et Ürünleri', 'Süt Ürünleri', 'Unlu Ürünler', 'Soslar', 'Kuru Gıda', 'İçecek', 'Sebze Meyve'];

function getStockLevel(item) {
  const ratio = item.stock / item.minStock;
  if (item.stock === 0) return 'empty';
  if (ratio <= 1) return 'critical';
  if (ratio <= 1.5) return 'low';
  return 'ok';
}

function StockBadge({ item }) {
  const level = getStockLevel(item);
  const map = {
    empty: { cls: 'badge-status badge-danger', label: '🔴 Tükenmiş' },
    critical: { cls: 'badge-status badge-danger', label: '⚠️ Kritik' },
    low: { cls: 'badge-status badge-warning', label: '🟡 Az' },
    ok: { cls: 'badge-status badge-success', label: '✅ Yeterli' },
  };
  const { cls, label } = map[level];
  return <span className={cls}>{label}</span>;
}

export default function Inventory() {
  const { state, dispatch } = useStore();

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('restopos_inventory');
      return saved ? JSON.parse(saved) : defaultInventory;
    } catch { return defaultInventory; }
  });

  const [activeTab, setActiveTab] = useState('stock'); // stock | incoming | missing
  const [showModal, setShowModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Tümü');
  const [movementSearch, setMovementSearch] = useState('');
  const [movementType, setMovementType] = useState('all'); // all | in | out
  const [orderNotes, setOrderNotes] = useState({}); // itemId -> note
  const [form, setForm] = useState({ name: '', unit: 'kg', stock: '', minStock: '', price: '', supplier: '', category: 'Kuru Gıda' });
  const [stockForm, setStockForm] = useState({ amount: '', note: '', supplier: '', type: 'in' });

  const save = (data) => {
    setItems(data);
    localStorage.setItem('restopos_inventory', JSON.stringify(data));
  };

  const movements = state.stockMovements || [];

  // Computed
  const lowStock = items.filter(i => getStockLevel(i) !== 'ok');
  const criticalStock = items.filter(i => ['critical', 'empty'].includes(getStockLevel(i)));
  const totalValue = items.reduce((s, i) => s + i.stock * i.price, 0);
  const totalIncoming = movements.filter(m => m.type === 'in').reduce((s, m) => s + m.amount * m.price, 0);

  const filteredItems = useMemo(() => items.filter(i => {
    const matchSearch = !search || i.name.toLowerCase().includes(search.toLowerCase()) || i.supplier.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'Tümü' || i.category === catFilter;
    return matchSearch && matchCat;
  }), [items, search, catFilter]);

  const filteredMovements = useMemo(() => movements.filter(m => {
    const matchSearch = !movementSearch || m.itemName.toLowerCase().includes(movementSearch.toLowerCase()) || m.supplier.toLowerCase().includes(movementSearch.toLowerCase());
    const matchType = movementType === 'all' || m.type === movementType;
    return matchSearch && matchType;
  }), [movements, movementSearch, movementType]);

  const missingItems = useMemo(() => items.filter(i => getStockLevel(i) !== 'ok').sort((a, b) => {
    const order = { empty: 0, critical: 1, low: 2 };
    return order[getStockLevel(a)] - order[getStockLevel(b)];
  }), [items]);

  // Handlers
  const openNew = () => {
    setEditItem(null);
    setForm({ name: '', unit: 'kg', stock: '', minStock: '', price: '', supplier: '', category: 'Kuru Gıda' });
    setShowModal(true);
  };
  const openEdit = (item) => { setEditItem(item); setForm({ ...item }); setShowModal(true); };

  const handleSave = () => {
    if (!form.name) return;
    if (editItem) {
      save(items.map(i => i.id === editItem.id ? { ...i, ...form, stock: Number(form.stock), minStock: Number(form.minStock), price: Number(form.price) } : i));
    } else {
      const newId = Math.max(...items.map(i => i.id), 0) + 1;
      save([...items, { ...form, id: newId, stock: Number(form.stock), minStock: Number(form.minStock), price: Number(form.price) }]);
    }
    setShowModal(false);
  };

  const handleStockUpdate = () => {
    const amt = Number(stockForm.amount);
    if (!amt || !showStockModal) return;
    const item = items.find(i => i.id === showStockModal.id);
    if (!item) return;

    const newStock = stockForm.type === 'in' ? item.stock + amt : Math.max(0, item.stock - amt);
    save(items.map(i => i.id === item.id ? { ...i, stock: newStock } : i));

    // Log movement
    dispatch({
      type: 'ADD_STOCK_MOVEMENT',
      payload: {
        itemId: item.id,
        itemName: item.name,
        type: stockForm.type,
        amount: amt,
        unit: item.unit,
        supplier: stockForm.type === 'in' ? (stockForm.supplier || item.supplier) : '',
        note: stockForm.note,
        price: item.price,
      }
    });

    setShowStockModal(null);
    setStockForm({ amount: '', note: '', supplier: '', type: 'in' });
  };

  const toggleOrderNote = (itemId, note) => {
    setOrderNotes(prev => ({ ...prev, [itemId]: note }));
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('tr-TR') + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info"><h3>{items.length}</h3><p>Toplam Ürün</p></div>
          <div className="stat-icon blue"><Package size={24} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <h3 style={criticalStock.length > 0 ? { color: 'var(--danger)' } : {}}>{criticalStock.length}</h3>
            <p>Kritik Stok</p>
          </div>
          <div className="stat-icon red"><AlertTriangle size={24} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <h3 style={lowStock.length > criticalStock.length ? { color: 'var(--warning)' } : {}}>{lowStock.length}</h3>
            <p>Stok Uyarısı</p>
          </div>
          <div className="stat-icon orange"><TrendingDown size={24} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info"><h3>₺{totalValue.toLocaleString('tr-TR')}</h3><p>Stok Değeri</p></div>
          <div className="stat-icon green"><TrendingUp size={24} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info"><h3>{movements.length}</h3><p>Toplam Hareket</p></div>
          <div className="stat-icon purple"><ClipboardList size={24} /></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 20 }}>
        <button className={`tab ${activeTab === 'stock' ? 'active' : ''}`} onClick={() => setActiveTab('stock')}>
          📦 Mevcut Stok ({items.length})
        </button>
        <button className={`tab ${activeTab === 'incoming' ? 'active' : ''}`} onClick={() => setActiveTab('incoming')}>
          📥 Alınanlar ({movements.filter(m => m.type === 'in').length})
        </button>
        <button
          className={`tab ${activeTab === 'missing' ? 'active' : ''}`}
          onClick={() => setActiveTab('missing')}
          style={missingItems.length > 0 ? { color: activeTab === 'missing' ? 'white' : 'var(--warning)' } : {}}
        >
          ⚠️ Eksikler ({missingItems.length})
        </button>
      </div>

      {/* === TAB: MEVCUT STOK === */}
      {activeTab === 'stock' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`pos-cat-btn ${catFilter === cat ? 'active' : ''}`}
                  onClick={() => setCatFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <div className="search-box">
                <Search />
                <input className="input" placeholder="Ürün veya tedarikçi ara..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 220 }} />
              </div>
              <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Hammadde Ekle</button>
            </div>
          </div>

          <div className="card">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Hammadde</th>
                    <th>Kategori</th>
                    <th>Mevcut Stok</th>
                    <th>Min. Stok</th>
                    <th>Birim Fiyat</th>
                    <th>Stok Değeri</th>
                    <th>Tedarikçi</th>
                    <th>Durum</th>
                    <th>İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.length === 0 && (
                    <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>Ürün bulunamadı</td></tr>
                  )}
                  {filteredItems.map(item => {
                    const level = getStockLevel(item);
                    const stockColor = level === 'ok' ? 'var(--success)' : level === 'low' ? 'var(--warning)' : 'var(--danger)';
                    return (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 600 }}>📦 {item.name}</td>
                        <td><span style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--bg-card)', padding: '2px 8px', borderRadius: 10 }}>{item.category}</span></td>
                        <td style={{ fontWeight: 700, color: stockColor }}>{item.stock} {item.unit}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{item.minStock} {item.unit}</td>
                        <td>₺{item.price}/{item.unit}</td>
                        <td style={{ fontWeight: 600 }}>₺{(item.stock * item.price).toLocaleString('tr-TR')}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{item.supplier}</td>
                        <td><StockBadge item={item} /></td>
                        <td>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button
                              className="btn btn-ghost btn-sm btn-icon"
                              title="Stok Giriş/Çıkış"
                              onClick={() => { setShowStockModal(item); setStockForm({ amount: '', note: '', supplier: item.supplier, type: 'in' }); }}
                            >
                              <ArrowDownCircle size={14} />
                            </button>
                            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openEdit(item)}><Edit2 size={14} /></button>
                            <button className="btn btn-ghost btn-sm btn-icon" style={{ color: 'var(--danger)' }} onClick={() => save(items.filter(i => i.id !== item.id))}><Trash2 size={14} /></button>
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

      {/* === TAB: ALINANLAR === */}
      {activeTab === 'incoming' && (
        <>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {[['all', 'Tümü'], ['in', '📥 Girişler'], ['out', '📤 Çıkışlar']].map(([val, label]) => (
                <button key={val} className={`pos-cat-btn ${movementType === val ? 'active' : ''}`} onClick={() => setMovementType(val)}>{label}</button>
              ))}
            </div>
            <div className="search-box" style={{ flex: 1, maxWidth: 300 }}>
              <Search />
              <input className="input" placeholder="Ürün veya tedarikçi ara..." value={movementSearch} onChange={e => setMovementSearch(e.target.value)} />
            </div>
            <div style={{ marginLeft: 'auto', color: 'var(--text-secondary)', fontSize: 13 }}>
              Toplam alım değeri: <strong style={{ color: 'var(--success)' }}>₺{totalIncoming.toLocaleString('tr-TR')}</strong>
            </div>
          </div>

          <div className="card">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Tarih/Saat</th>
                    <th>Tür</th>
                    <th>Ürün</th>
                    <th>Miktar</th>
                    <th>Birim Fiyat</th>
                    <th>Toplam</th>
                    <th>Tedarikçi</th>
                    <th>Not</th>
                    <th>Personel</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovements.length === 0 && (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: 60 }}>
                        <div style={{ color: 'var(--text-muted)' }}>
                          <ClipboardList size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
                          <p>Henüz stok hareketi yok.</p>
                          <p style={{ fontSize: 12, marginTop: 4 }}>Mevcut Stok sekmesinden stok girişi/çıkışı yaparak buraya kayıt düşebilirsiniz.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                  {filteredMovements.map(m => (
                    <tr key={m.id}>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Clock size={12} />
                          {formatDate(m.time)}
                        </div>
                      </td>
                      <td>
                        {m.type === 'in'
                          ? <span className="badge-status badge-success"><ArrowDownCircle size={12} /> Giriş</span>
                          : <span className="badge-status badge-danger"><ArrowUpCircle size={12} /> Çıkış</span>
                        }
                      </td>
                      <td style={{ fontWeight: 600 }}>📦 {m.itemName}</td>
                      <td style={{ fontWeight: 700, color: m.type === 'in' ? 'var(--success)' : 'var(--danger)' }}>
                        {m.type === 'in' ? '+' : '-'}{m.amount} {m.unit}
                      </td>
                      <td>₺{m.price}/{m.unit}</td>
                      <td style={{ fontWeight: 600, color: m.type === 'in' ? 'var(--success)' : 'var(--danger)' }}>
                        {m.type === 'in' ? '+' : '-'}₺{(m.amount * m.price).toLocaleString('tr-TR')}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{m.supplier || '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{m.note || '—'}</td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{m.staff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* === TAB: EKSİKLER === */}
      {activeTab === 'missing' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--danger)' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--danger)', display: 'inline-block' }} />
                Kritik/Tükenmiş: <strong>{criticalStock.length}</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--warning)' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--warning)', display: 'inline-block' }} />
                Az Stok: <strong>{lowStock.length - criticalStock.length}</strong>
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => {
                missingItems.forEach(item => {
                  setShowStockModal(item);
                });
              }}
            >
              <ShoppingCart size={16} /> Sipariş Ver
            </button>
          </div>

          {missingItems.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <CheckCircle2 size={64} style={{ color: 'var(--success)', opacity: 0.6 }} />
                <h3>🎉 Tüm stoklar yeterli!</h3>
                <p>Şu an eksik veya az olan ürün bulunmuyor.</p>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {missingItems.map(item => {
                const level = getStockLevel(item);
                const borderColor = level === 'empty' ? 'var(--danger)' : level === 'critical' ? 'var(--danger)' : 'var(--warning)';
                const bgColor = level === 'low' ? 'rgba(245,158,11,0.05)' : 'rgba(239,68,68,0.05)';
                const needed = Math.max(0, item.minStock * 2 - item.stock);

                return (
                  <div key={item.id} className="card" style={{ border: `1px solid ${borderColor}`, background: bgColor }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                      {/* Ürün bilgisi */}
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                          <StockBadge item={item} />
                          <span style={{ fontWeight: 700, fontSize: 16 }}>📦 {item.name}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 20, fontSize: 13, color: 'var(--text-secondary)' }}>
                          <span>Kategori: <strong>{item.category}</strong></span>
                          <span>Tedarikçi: <strong>{item.supplier}</strong></span>
                          <span>Birim: <strong>{item.unit}</strong></span>
                        </div>
                      </div>

                      {/* Stok göstergesi */}
                      <div style={{ textAlign: 'center', minWidth: 120 }}>
                        <div style={{ fontSize: 28, fontWeight: 800, color: borderColor }}>{item.stock}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Mevcut / {item.unit}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Min: {item.minStock} {item.unit}</div>
                      </div>

                      {/* Önerilen sipariş */}
                      <div style={{ textAlign: 'center', minWidth: 130 }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--info)' }}>{needed} {item.unit}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Önerilen sipariş</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>≈ ₺{(needed * item.price).toLocaleString('tr-TR')}</div>
                      </div>

                      {/* Not alanı */}
                      <div style={{ minWidth: 180 }}>
                        <input
                          className="input"
                          placeholder="Sipariş notu..."
                          value={orderNotes[item.id] || ''}
                          onChange={e => toggleOrderNote(item.id, e.target.value)}
                          style={{ fontSize: 13, padding: '6px 10px' }}
                        />
                      </div>

                      {/* Aksiyonlar */}
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => { setShowStockModal(item); setStockForm({ amount: String(needed), note: orderNotes[item.id] || '', supplier: item.supplier, type: 'in' }); }}
                        >
                          <ArrowDownCircle size={14} /> Stok Giriş
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(item)}>
                          <Edit2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div style={{ marginTop: 12 }}>
                      <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${Math.min(100, (item.stock / (item.minStock * 2)) * 100)}%`,
                          background: borderColor,
                          borderRadius: 3,
                          transition: 'width 0.5s ease'
                        }} />
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                        Stok seviyesi: {Math.round((item.stock / (item.minStock * 2)) * 100)}% (Hedef: {item.minStock * 2} {item.unit})
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* === MODAL: Ürün Ekle/Düzenle === */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editItem ? '✏️ Ürün Düzenle' : '➕ Yeni Hammadde'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <div className="form-group">
              <label className="form-label">Ad</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Örn: Dana Kıyma" />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Kategori</label>
                <select className="select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.filter(c => c !== 'Tümü').map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Birim</label>
                <select className="select" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                  <option>kg</option><option>lt</option><option>adet</option><option>paket</option><option>kutu</option><option>gram</option>
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Mevcut Stok</label>
                <input className="input" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Min. Stok (Uyarı sınırı)</label>
                <input className="input" type="number" value={form.minStock} onChange={e => setForm({ ...form, minStock: e.target.value })} placeholder="0" />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Birim Fiyat (₺)</label>
                <input className="input" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Tedarikçi</label>
                <input className="input" value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} placeholder="Örn: Et Deposu" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>İptal</button>
              <button className="btn btn-primary" onClick={handleSave}>💾 Kaydet</button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL: Stok Giriş/Çıkış === */}
      {showStockModal && (
        <div className="modal-overlay" onClick={() => setShowStockModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 460 }}>
            <div className="modal-header">
              <h3>📦 {showStockModal.name} — Stok İşlemi</h3>
              <button className="modal-close" onClick={() => setShowStockModal(null)}><X size={18} /></button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
              <button
                className={`btn ${stockForm.type === 'in' ? 'btn-success' : 'btn-ghost'}`}
                style={{ justifyContent: 'center' }}
                onClick={() => setStockForm(f => ({ ...f, type: 'in' }))}
              >
                <ArrowDownCircle size={16} /> Stok Girişi
              </button>
              <button
                className={`btn ${stockForm.type === 'out' ? 'btn-danger' : 'btn-ghost'}`}
                style={{ justifyContent: 'center' }}
                onClick={() => setStockForm(f => ({ ...f, type: 'out' }))}
              >
                <ArrowUpCircle size={16} /> Stok Çıkışı
              </button>
            </div>

            <div style={{ background: 'var(--bg-input)', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Mevcut stok:</span>
                <strong style={{ color: 'var(--accent)' }}>{showStockModal.stock} {showStockModal.unit}</strong>
              </div>
              {stockForm.amount && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>İşlem sonrası:</span>
                  <strong style={{ color: stockForm.type === 'in' ? 'var(--success)' : 'var(--danger)' }}>
                    {stockForm.type === 'in'
                      ? showStockModal.stock + Number(stockForm.amount)
                      : Math.max(0, showStockModal.stock - Number(stockForm.amount))
                    } {showStockModal.unit}
                  </strong>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Miktar ({showStockModal.unit})</label>
              <input className="input" type="number" value={stockForm.amount} onChange={e => setStockForm(f => ({ ...f, amount: e.target.value }))} placeholder="0" autoFocus />
            </div>
            {stockForm.type === 'in' && (
              <div className="form-group">
                <label className="form-label">Tedarikçi</label>
                <input className="input" value={stockForm.supplier} onChange={e => setStockForm(f => ({ ...f, supplier: e.target.value }))} placeholder={showStockModal.supplier} />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Not (isteğe bağlı)</label>
              <input className="input" value={stockForm.note} onChange={e => setStockForm(f => ({ ...f, note: e.target.value }))} placeholder={stockForm.type === 'in' ? 'Fatura no, açıklama...' : 'Kullanım sebebi...'} />
            </div>

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowStockModal(null)}>İptal</button>
              <button
                className={`btn ${stockForm.type === 'in' ? 'btn-success' : 'btn-danger'}`}
                onClick={handleStockUpdate}
                disabled={!stockForm.amount}
              >
                {stockForm.type === 'in' ? <><ArrowDownCircle size={16} /> Giriş Yap</> : <><ArrowUpCircle size={16} /> Çıkış Yap</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
