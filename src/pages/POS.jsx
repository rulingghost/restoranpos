import { useState, useEffect } from 'react';
import { useStore } from '../store/StoreContext';
import { Search, Trash2, Minus, Plus, Send, CreditCard, Banknote, X, FileText, MessageSquare, ShoppingBag, Truck, UtensilsCrossed, SplitSquareHorizontal, Calculator, ArrowLeft } from 'lucide-react';

const quickNotes = ['Az pişmiş','Orta pişmiş','İyi pişmiş','Şekersiz','Az şekerli','Sütlü','Sütsüz','Acısız','Az acılı','Çok acılı','Soğuk','Sıcak','Büyük boy','Küçük boy','Glutensiz','Laktozsuz','Ekstra sos'];

export default function POS({ setActivePage }) {
  const { state, dispatch } = useStore();
  const [selectedTable, setSelectedTable] = useState(window._selectedTable || state.tables[0]?.id || 1);
  const [orderType, setOrderType] = useState('dine-in');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [showExtras, setShowExtras] = useState(null);
  const [selectedExtras, setSelectedExtras] = useState([]);
  const [itemNote, setItemNote] = useState('');
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState('fixed');
  const [cashGiven, setCashGiven] = useState('');
  const [lastOrder, setLastOrder] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [showSplit, setShowSplit] = useState(false);
  const [splitCount, setSplitCount] = useState(2);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    if (window._selectedTable) { setSelectedTable(window._selectedTable); delete window._selectedTable; }
  }, []);

  const table = state.tables.find(t => t.id === selectedTable);
  const cartItems = table?.order?.items || [];
  const cur = state.settings.currency;

  const filteredProducts = state.products.filter(p => {
    const matchCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const getItemTotal = (item) => (item.price + (item.extrasTotal || 0)) * item.qty;
  const subtotal = cartItems.reduce((s, i) => s + getItemTotal(i), 0);
  const rawDiscount = discountType === 'percent' ? subtotal * (discount / 100) : discount;
  const discountAmount = Math.min(subtotal, Math.max(0, rawDiscount));
  const tax = (subtotal - discountAmount) * (state.settings.taxRate / 100);
  const total = subtotal - discountAmount + tax;
  const change = cashGiven ? Math.max(0, Number(cashGiven) - total) : 0;

  const handleProductClick = (product) => {
    const availableExtras = state.extras.filter(e => e.categoryIds.includes(product.categoryId));
    if (availableExtras.length > 0) {
      setShowExtras(product); setSelectedExtras([]); setItemNote('');
    } else {
      dispatch({ type: 'ADD_TO_CART', payload: { tableId: selectedTable, product, selectedExtras: [], note: '' } });
    }
  };

  const toggleExtra = (extra) => {
    setSelectedExtras(prev => prev.find(e => e.id === extra.id) ? prev.filter(e => e.id !== extra.id) : [...prev, extra]);
  };

  const confirmExtras = () => {
    dispatch({ type: 'ADD_TO_CART', payload: { tableId: selectedTable, product: showExtras, selectedExtras, note: itemNote } });
    setShowExtras(null); setSelectedExtras([]); setItemNote('');
  };

  const handlePay = (method) => {
    const orderData = {
      items: [...cartItems], subtotal, discount: discountAmount, tax, total,
      paymentMethod: method, tableName: table.name, time: new Date(),
      orderType, customerName, customerPhone,
      change: method === 'cash' ? change : 0,
    };
    setLastOrder(orderData);
    dispatch({ type: 'COMPLETE_ORDER', payload: { tableId: selectedTable, paymentMethod: method, discount: discountAmount } });
    setShowPayment(false); setDiscount(0); setCashGiven(''); setShowReceipt(true);
  };

  const saveNote = () => {
    if (editingNote) {
      dispatch({ type: 'UPDATE_ITEM_NOTE', payload: { tableId: selectedTable, itemId: editingNote, note: noteText } });
      setEditingNote(null); setNoteText('');
    }
  };

  const handleCancelOrder = () => {
    dispatch({ type: 'CANCEL_ORDER', payload: { tableId: selectedTable, reason: cancelReason || 'Belirtilmedi' } });
    setShowCancel(false);
    setCancelReason('');
  };

  const availableExtrasForProduct = showExtras ? state.extras.filter(e => e.categoryIds.includes(showExtras.categoryId)) : [];
  const extrasPreviewTotal = showExtras ? showExtras.price + selectedExtras.reduce((s, e) => s + e.price, 0) : 0;

  return (
    <div className="pos-layout">
      <div className="pos-products">
        {/* Order type & table selection */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {setActivePage && (
            <button className="btn btn-ghost" onClick={() => setActivePage('tables')} style={{ padding: '8px 12px', marginRight: 4 }}>
              <ArrowLeft size={18}/> Geri
            </button>
          )}
          {[
            { id: 'dine-in', icon: <UtensilsCrossed size={14}/>, label: 'Masada' },
            { id: 'takeaway', icon: <ShoppingBag size={14}/>, label: 'Paket' },
            { id: 'delivery', icon: <Truck size={14}/>, label: 'Kurye' },
          ].map(t => (
            <button key={t.id} className={`pos-cat-btn ${orderType === t.id ? 'active' : ''}`}
              onClick={() => setOrderType(t.id)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
          {orderType === 'dine-in' && (
            <select className="select" style={{ width: 200 }} value={selectedTable} onChange={e => setSelectedTable(Number(e.target.value))}>
              {state.tables.map(t => (
                <option key={t.id} value={t.id}>{t.name} ({t.zone}) {t.status === 'occupied' ? '🔴' : '🟢'}</option>
              ))}
            </select>
          )}
          <div className="search-box" style={{ flex: 1 }}>
            <Search /><input className="input" placeholder="Ürün ara..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="pos-categories">
          <button className={`pos-cat-btn ${selectedCategory === 'all' ? 'active' : ''}`} onClick={() => setSelectedCategory('all')}>🍽️ Tümü</button>
          {state.categories.map(cat => (
            <button key={cat.id} className={`pos-cat-btn ${selectedCategory === cat.id ? 'active' : ''}`} onClick={() => setSelectedCategory(cat.id)}>
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>

        <div className="pos-product-grid">
          {filteredProducts.map(product => {
            const hasExtras = state.extras.some(e => e.categoryIds.includes(product.categoryId));
            return (
              <div key={product.id} className="pos-product-card" onClick={() => handleProductClick(product)}>
                <div className="product-emoji">{product.emoji}</div>
                <div className="product-name">{product.name}</div>
                <div className="product-price">{cur}{product.price}</div>
                {hasExtras && <div style={{ fontSize: 10, color: 'var(--warning)', marginTop: 4, fontWeight: 600 }}>+ Ekstra</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* CART */}
      <div className="pos-cart">
        <div className="cart-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>🛒 {orderType === 'dine-in' ? table?.name : orderType === 'takeaway' ? 'Paket Servis' : 'Kurye'}</h3>
          <span className="badge-status badge-info">{cartItems.length} kalem</span>
        </div>

        {/* Customer info for takeaway/delivery */}
        {orderType !== 'dine-in' && (
          <div style={{ padding: '8px 20px', borderBottom: '1px solid var(--border)' }}>
            <input className="input" placeholder="Müşteri adı" value={customerName} onChange={e => setCustomerName(e.target.value)} style={{ marginBottom: 6, fontSize: 13, padding: '6px 10px' }} />
            <input className="input" placeholder="Telefon" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} style={{ fontSize: 13, padding: '6px 10px' }} />
          </div>
        )}

        <div className="cart-items">
          {cartItems.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}><p style={{ fontSize: 13 }}>Sepet boş</p></div>
          ) : (
            cartItems.map(item => (
              <div key={item.itemId} style={{ borderBottom: '1px solid var(--border)', padding: '10px 0' }}>
                <div className="cart-item" style={{ borderBottom: 'none', padding: 0 }}>
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.emoji} {item.name}</div>
                    <div className="cart-item-price">{cur}{getItemTotal(item)}</div>
                  </div>
                  <div className="cart-item-qty">
                    <button onClick={() => dispatch({ type: 'UPDATE_QTY', payload: { tableId: selectedTable, itemId: item.itemId, qty: item.qty - 1 } })}><Minus size={14}/></button>
                    <span>{item.qty}</span>
                    <button onClick={() => dispatch({ type: 'UPDATE_QTY', payload: { tableId: selectedTable, itemId: item.itemId, qty: item.qty + 1 } })}><Plus size={14}/></button>
                    <button style={{ background: 'var(--danger-bg)', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                      onClick={() => dispatch({ type: 'REMOVE_FROM_CART', payload: { tableId: selectedTable, itemId: item.itemId } })}><Trash2 size={14}/></button>
                  </div>
                </div>
                {item.extras?.length > 0 && (
                  <div style={{ paddingLeft: 4, marginTop: 4 }}>
                    {item.extras.map((ext, i) => (
                      <span key={i} style={{ fontSize: 11, color: 'var(--warning)', marginRight: 4, background: 'var(--warning-bg)', padding: '2px 6px', borderRadius: 4 }}>+{ext.name} ({cur}{ext.price})</span>
                    ))}
                  </div>
                )}
                {item.note && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontStyle: 'italic' }}>📝 {item.note}</div>}
                <button onClick={() => { setEditingNote(item.itemId); setNoteText(item.note || ''); }}
                  style={{ fontSize: 11, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', marginTop: 4, padding: 0 }}>
                  <MessageSquare size={11} style={{ verticalAlign: -2 }}/> {item.note ? 'Notu düzenle' : 'Not ekle'}
                </button>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total"><span>Ara Toplam</span><span>{cur}{subtotal}</span></div>
            {discountAmount > 0 && <div className="cart-total" style={{ color: 'var(--danger)' }}><span>İndirim</span><span>-{cur}{discountAmount.toFixed(0)}</span></div>}
            <div className="cart-total"><span>KDV (%{state.settings.taxRate})</span><span>{cur}{tax.toFixed(2)}</span></div>
            <div className="cart-total grand"><span>Toplam</span><span style={{ color: 'var(--success)' }}>{cur}{total.toFixed(2)}</span></div>
            <div className="cart-actions">
              {orderType === 'dine-in' && <button className="btn btn-ghost btn-sm" onClick={() => dispatch({ type: 'SEND_TO_KITCHEN', payload: selectedTable })}><Send size={16}/> Mutfağa</button>}
              <button className="btn btn-ghost btn-sm" onClick={() => setShowSplit(true)}><SplitSquareHorizontal size={16}/> Böl</button>
              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)', borderColor: 'var(--danger-bg)' }} onClick={() => setShowCancel(true)}><X size={16}/> İptal</button>
              <button className="btn btn-primary btn-sm" onClick={() => { setShowPayment(true); setCashGiven(''); }}><CreditCard size={16}/> Ödeme</button>
            </div>
          </div>
        )}
      </div>

      {/* EXTRAS MODAL */}
      {showExtras && (
        <div className="modal-overlay" onClick={() => setShowExtras(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>{showExtras.emoji} {showExtras.name}</h3><button className="modal-close" onClick={() => setShowExtras(null)}><X size={18}/></button></div>
            <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: 12, marginBottom: 16, display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
              <span>Ürün: {cur}{showExtras.price}</span>
              <span style={{ color: 'var(--success)' }}>Toplam: {cur}{extrasPreviewTotal}</span>
            </div>
            {availableExtrasForProduct.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Ekstralar</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {availableExtrasForProduct.map(ext => {
                    const sel = selectedExtras.find(e => e.id === ext.id);
                    return (
                      <div key={ext.id} onClick={() => toggleExtra(ext)} style={{
                        padding: '10px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'var(--transition)',
                        border: `2px solid ${sel ? 'var(--accent)' : 'var(--border)'}`, background: sel ? 'var(--accent-glow)' : 'var(--bg-card)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      }}>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{ext.name}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>+{cur}{ext.price}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Hızlı Not</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                {quickNotes.filter(n => {
                  const catId = showExtras.categoryId;
                  if ([1].includes(catId) && ['Az pişmiş','Orta pişmiş','İyi pişmiş','Acısız','Az acılı','Çok acılı','Ekstra sos'].includes(n)) return true;
                  if ([6].includes(catId) && ['Şekersiz','Az şekerli','Sütlü','Sütsüz','Soğuk','Sıcak','Büyük boy','Küçük boy'].includes(n)) return true;
                  if ([7].includes(catId) && ['Şekersiz','Soğuk','Sıcak'].includes(n)) return true;
                  return ['Glutensiz','Laktozsuz'].includes(n);
                }).map(n => (
                  <button key={n} className="pos-cat-btn" style={{ fontSize: 11, padding: '4px 10px' }}
                    onClick={() => setItemNote(prev => prev ? `${prev}, ${n}` : n)}>{n}</button>
                ))}
              </div>
              <input className="input" value={itemNote} onChange={e => setItemNote(e.target.value)} placeholder="Özel not yazın..." />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => { dispatch({ type: 'ADD_TO_CART', payload: { tableId: selectedTable, product: showExtras, selectedExtras: [], note: itemNote } }); setShowExtras(null); setItemNote(''); }}>Ekstrasız</button>
              <button className="btn btn-primary" onClick={confirmExtras}>{selectedExtras.length > 0 ? `${selectedExtras.length} Ekstra ile` : ''} Ekle — {cur}{extrasPreviewTotal}</button>
            </div>
          </div>
        </div>
      )}

      {/* NOTE MODAL */}
      {editingNote && (
        <div className="modal-overlay" onClick={() => setEditingNote(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="modal-header"><h3>📝 Sipariş Notu</h3><button className="modal-close" onClick={() => setEditingNote(null)}><X size={18}/></button></div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {quickNotes.slice(0, 10).map(n => (
                <button key={n} className="pos-cat-btn" style={{ fontSize: 11, padding: '4px 10px' }}
                  onClick={() => setNoteText(prev => prev ? `${prev}, ${n}` : n)}>{n}</button>
              ))}
            </div>
            <div className="form-group"><input className="input" value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Not yazın..." autoFocus /></div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setEditingNote(null)}>İptal</button><button className="btn btn-primary" onClick={saveNote}>Kaydet</button></div>
          </div>
        </div>
      )}

      {/* SPLIT BILL */}
      {showSplit && (
        <div className="modal-overlay" onClick={() => setShowSplit(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header"><h3>✂️ Hesabı Böl</h3><button className="modal-close" onClick={() => setShowSplit(false)}><X size={18}/></button></div>
            <div className="form-group">
              <label className="form-label">Kaç kişiye bölünecek?</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button className="btn btn-ghost btn-icon" onClick={() => setSplitCount(Math.max(2, splitCount - 1))}><Minus size={16}/></button>
                <span style={{ fontSize: 32, fontWeight: 800, minWidth: 40, textAlign: 'center' }}>{splitCount}</span>
                <button className="btn btn-ghost btn-icon" onClick={() => setSplitCount(splitCount + 1)}><Plus size={16}/></button>
              </div>
            </div>
            <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: 16 }}>
              <div className="cart-total"><span>Toplam</span><span>{cur}{total.toFixed(2)}</span></div>
              <div className="cart-total grand"><span>Kişi Başı</span><span style={{ color: 'var(--success)', fontSize: 24 }}>{cur}{(total / splitCount).toFixed(2)}</span></div>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setShowSplit(false)}>Kapat</button></div>
          </div>
        </div>
      )}

      {/* CANCEL MODAL */}
      {showCancel && (
        <div className="modal-overlay" onClick={() => setShowCancel(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header"><h3>⚠️ Siparişi İptal Et</h3><button className="modal-close" onClick={() => setShowCancel(false)}><X size={18}/></button></div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Bu sipariş iptal edilecek ve masa boşaltılacaktır. Bu işlem loglanacaktır.</p>
            <div className="form-group">
              <label className="form-label">İptal Sebebi</label>
              <select className="select" value={cancelReason} onChange={e => setCancelReason(e.target.value)}>
                <option value="">Sebep Seçin...</option>
                <option>Müşteri vazgeçti</option>
                <option>Yanlış girildi</option>
                <option>Malzeme yok</option>
                <option>Diğer</option>
              </select>
            </div>
            {cancelReason === 'Diğer' && (
              <div className="form-group">
                <input className="input" placeholder="Detay girin..." onChange={e => setCancelReason(e.target.value)} />
              </div>
            )}
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowCancel(false)}>Vazgeç</button>
              <button className="btn btn-danger" onClick={handleCancelOrder} disabled={!cancelReason}>Siparişi İptal Et</button>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT */}
      {showPayment && (
        <div className="modal-overlay" onClick={() => setShowPayment(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>💰 Ödeme</h3><button className="modal-close" onClick={() => setShowPayment(false)}><X size={18}/></button></div>
            <div className="grid-2" style={{ marginBottom: 12 }}>
              <div className="form-group">
                <label className="form-label">İndirim</label>
                <input className="input" type="number" value={discount} onChange={e => setDiscount(Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">Tür</label>
                <select className="select" value={discountType} onChange={e => setDiscountType(e.target.value)}>
                  <option value="fixed">{cur} Sabit</option><option value="percent">% Yüzde</option>
                </select>
              </div>
            </div>
            <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', padding: 16, marginBottom: 16 }}>
              <div className="cart-total"><span>Ara Toplam</span><span>{cur}{subtotal}</span></div>
              {discountAmount > 0 && <div className="cart-total" style={{ color: 'var(--danger)' }}><span>İndirim {discountType === 'percent' ? `(%${discount})` : ''}</span><span>-{cur}{discountAmount.toFixed(2)}</span></div>}
              <div className="cart-total"><span>KDV</span><span>{cur}{tax.toFixed(2)}</span></div>
              <div className="cart-total grand"><span>TOPLAM</span><span style={{ color: 'var(--success)', fontSize: 24 }}>{cur}{total.toFixed(2)}</span></div>
            </div>
            <div className="form-group">
              <label className="form-label"><Calculator size={14} style={{ verticalAlign: -2 }}/> Nakit — Verilen Tutar</label>
              <input className="input" type="number" value={cashGiven} onChange={e => setCashGiven(e.target.value)} placeholder="0" style={{ fontSize: 18, fontWeight: 700, textAlign: 'center' }} />
              {cashGiven && Number(cashGiven) >= total && (
                <div style={{ textAlign: 'center', marginTop: 8, fontSize: 20, fontWeight: 800, color: 'var(--success)' }}>
                  Para Üstü: {cur}{(Number(cashGiven) - total).toFixed(2)}
                </div>
              )}
              <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                {[50,100,200,500].map(n => (
                  <button key={n} className="btn btn-ghost btn-sm" onClick={() => setCashGiven(String(n))}>{cur}{n}</button>
                ))}
                <button className="btn btn-ghost btn-sm" onClick={() => setCashGiven(String(Math.ceil(total / 10) * 10))}>Yuvarla</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setCashGiven(String(total.toFixed(2)))}>Tam</button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
              <button className="btn btn-success btn-lg" style={{ justifyContent: 'center' }} onClick={() => handlePay('cash')}><Banknote size={20}/> Nakit</button>
              <button className="btn btn-primary btn-lg" style={{ justifyContent: 'center' }} onClick={() => handlePay('card')}><CreditCard size={20}/> Kart</button>
            </div>
          </div>
        </div>
      )}

      {/* RECEIPT */}
      {showReceipt && lastOrder && (
        <div className="modal-overlay" onClick={() => setShowReceipt(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>🧾 Fiş</h3><button className="modal-close" onClick={() => setShowReceipt(false)}><X size={18}/></button></div>
            <div className="receipt">
              <h2>{state.settings.restaurantName}</h2>
              <div className="receipt-info">{state.settings.address}<br/>{state.settings.phone}</div>
              <hr/>
              <div className="receipt-row"><span>{lastOrder.orderType === 'dine-in' ? lastOrder.tableName : lastOrder.orderType === 'takeaway' ? 'PAKET SERVİS' : 'KURYE'}</span><span>{lastOrder.time.toLocaleString('tr-TR')}</span></div>
              {lastOrder.customerName && <div className="receipt-row"><span>Müşteri</span><span>{lastOrder.customerName}</span></div>}
              <hr/>
              {lastOrder.items.map((item, i) => (
                <div key={i}>
                  <div className="receipt-row"><span>{item.qty}x {item.name}</span><span>{cur}{(item.price * item.qty).toFixed(2)}</span></div>
                  {item.extras?.map((ext, j) => <div className="receipt-row" key={j} style={{ fontSize: 11, color: '#888', paddingLeft: 12 }}><span>  +{ext.name}</span><span>{cur}{(ext.price * item.qty).toFixed(2)}</span></div>)}
                  {item.note && <div style={{ fontSize: 10, color: '#999', paddingLeft: 12 }}>Not: {item.note}</div>}
                </div>
              ))}
              <hr/>
              <div className="receipt-row"><span>Ara Toplam</span><span>{cur}{lastOrder.subtotal.toFixed(2)}</span></div>
              {lastOrder.discount > 0 && <div className="receipt-row"><span>İndirim</span><span>-{cur}{lastOrder.discount.toFixed(2)}</span></div>}
              <div className="receipt-row"><span>KDV</span><span>{cur}{lastOrder.tax.toFixed(2)}</span></div>
              <div className="receipt-row receipt-total"><span>TOPLAM</span><span>{cur}{lastOrder.total.toFixed(2)}</span></div>
              {lastOrder.paymentMethod === 'cash' && lastOrder.change > 0 && (
                <><hr/><div className="receipt-row"><span>Verilen</span><span>{cur}{(lastOrder.total + lastOrder.change).toFixed(2)}</span></div>
                <div className="receipt-row" style={{ fontWeight: 700 }}><span>Para Üstü</span><span>{cur}{lastOrder.change.toFixed(2)}</span></div></>
              )}
              <hr/>
              <div style={{ textAlign: 'center', fontSize: 11, color: '#999', marginTop: 8 }}>
                {lastOrder.paymentMethod === 'cash' ? 'NAKİT' : 'KREDİ KARTI'}<br/>{state.settings.receiptFooter}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowReceipt(false)}>Kapat</button>
              <button className="btn btn-primary" onClick={() => window.print()}><FileText size={16}/> Yazdır</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
