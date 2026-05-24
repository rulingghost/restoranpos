import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Plus, X, Trash2, Wallet, ArrowDownCircle, ArrowUpCircle, Search, HelpCircle, CheckCircle } from 'lucide-react';

export default function CashRegister() {
  const { state, dispatch } = useStore();
  const [tab, setTab] = useState('expenses');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddLost, setShowAddLost] = useState(false);
  
  const [expenseForm, setExpenseForm] = useState({ amount: '', category: 'Mutfak', desc: '' });
  const [lostForm, setLostForm] = useState({ item: '', location: '', contactInfo: '' });

  const cur = state.settings.currency;

  // Expenses calculations
  const today = new Date().toDateString();
  const todaysSales = state.completedOrders.filter(o => new Date(o.time).toDateString() === today);
  const totalIncome = todaysSales.reduce((s, o) => s + o.total, 0);
  const totalCashIncome = todaysSales.filter(o => o.paymentMethod === 'cash').reduce((s, o) => s + o.total, 0);
  const todaysExpenses = (state.expenses || []).filter(e => new Date(e.time).toDateString() === today);
  const totalExpense = todaysExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const netCash = totalCashIncome - totalExpense;

  const handleAddExpense = () => {
    if (!expenseForm.amount) return;
    dispatch({ type: 'ADD_EXPENSE', payload: { ...expenseForm, amount: Number(expenseForm.amount) } });
    setShowAddExpense(false);
    setExpenseForm({ amount: '', category: 'Mutfak', desc: '' });
  };

  const handleAddLost = () => {
    if (!lostForm.item) return;
    dispatch({ type: 'ADD_LOST_ITEM', payload: lostForm });
    setShowAddLost(false);
    setLostForm({ item: '', location: '', contactInfo: '' });
  };

  return (
    <div>
      <div className="tabs">
        <button className={`tab ${tab === 'expenses' ? 'active' : ''}`} onClick={() => setTab('expenses')}>Kasa İşlemleri & Giderler</button>
        <button className={`tab ${tab === 'lost' ? 'active' : ''}`} onClick={() => setTab('lost')}>Kayıp Eşya</button>
      </div>

      {tab === 'expenses' && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-info"><h3>{cur}{totalCashIncome.toFixed(2)}</h3><p>Bugün Nakit Girişi</p></div>
              <div className="stat-icon green"><ArrowUpCircle size={24} /></div>
            </div>
            <div className="stat-card">
              <div className="stat-info"><h3 style={{ color: 'var(--danger)' }}>{cur}{totalExpense.toFixed(2)}</h3><p>Bugün Gider / Kasa Çıkışı</p></div>
              <div className="stat-icon red"><ArrowDownCircle size={24} /></div>
            </div>
            <div className="stat-card" style={{ borderColor: netCash >= 0 ? 'var(--success)' : 'var(--danger)' }}>
              <div className="stat-info"><h3 style={{ color: netCash >= 0 ? 'var(--success)' : 'var(--danger)' }}>{cur}{netCash.toFixed(2)}</h3><p>Net Kasa</p></div>
              <div className="stat-icon blue"><Wallet size={24} /></div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Gider & Kasa Çıkışları (Bugün)</div>
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddExpense(true)}><Plus size={14} /> Gider Ekle</button>
            </div>
            
            {(state.expenses || []).length === 0 ? (
              <div className="empty-state"><p>Henüz gider eklenmedi</p></div>
            ) : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Kategori</th><th>Açıklama</th><th>Tutar</th><th>Ekleyen</th><th>Saat</th><th>İşlem</th></tr></thead>
                  <tbody>
                    {(state.expenses || []).map(e => (
                      <tr key={e.id}>
                        <td style={{ fontWeight: 600 }}>{e.category}</td>
                        <td>{e.desc}</td>
                        <td style={{ fontWeight: 700, color: 'var(--danger)' }}>-{cur}{e.amount}</td>
                        <td>{e.staff}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{new Date(e.time).toLocaleString('tr-TR')}</td>
                        <td><button className="btn btn-ghost btn-sm btn-icon" style={{ color: 'var(--danger)' }} onClick={() => dispatch({ type: 'DELETE_EXPENSE', payload: e.id })}><Trash2 size={14} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'lost' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">Kayıp / Bulunan Eşyalar</div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddLost(true)}><Plus size={14} /> Eşya Ekle</button>
          </div>
          
          {(state.lostItems || []).length === 0 ? (
            <div className="empty-state"><HelpCircle size={48} /><h3>Kayıp eşya kaydı yok</h3></div>
          ) : (
            <div className="table-container">
              <table>
                <thead><tr><th>Eşya</th><th>Bulunan Yer</th><th>İletişim/Not</th><th>Ekleyen</th><th>Tarih</th><th>Durum</th><th>İşlem</th></tr></thead>
                <tbody>
                  {(state.lostItems || []).map(item => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.item}</td>
                      <td>{item.location}</td>
                      <td>{item.contactInfo}</td>
                      <td>{item.staff}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(item.time).toLocaleDateString('tr-TR')}</td>
                      <td>
                        <span className={`badge-status ${item.status === 'found' ? 'badge-warning' : 'badge-success'}`}>
                          {item.status === 'found' ? 'Bekliyor' : 'Teslim Edildi'}
                        </span>
                      </td>
                      <td>
                        {item.status === 'found' && (
                          <button className="btn btn-success btn-sm" onClick={() => dispatch({ type: 'UPDATE_LOST_ITEM', payload: { id: item.id, status: 'returned', returnTime: new Date().toISOString() } })}>
                            <CheckCircle size={14} style={{ marginRight: 4 }} /> Teslim Et
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Expense Modal */}
      {showAddExpense && (
        <div className="modal-overlay" onClick={() => setShowAddExpense(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>💸 Yeni Gider Ekle</h3><button className="modal-close" onClick={() => setShowAddExpense(false)}><X size={18} /></button></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Tutar ({cur}) *</label><input className="input" type="number" value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} autoFocus /></div>
              <div className="form-group"><label className="form-label">Kategori</label>
                <select className="select" value={expenseForm.category} onChange={e => setExpenseForm({...expenseForm, category: e.target.value})}>
                  <option>Mutfak Malzemesi</option><option>Kurye / Yol</option><option>Temizlik</option><option>Fatura</option><option>Diğer</option>
                </select>
              </div>
            </div>
            <div className="form-group"><label className="form-label">Açıklama</label><input className="input" value={expenseForm.desc} onChange={e => setExpenseForm({...expenseForm, desc: e.target.value})} placeholder="Örn: Manav ödemesi" /></div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setShowAddExpense(false)}>İptal</button><button className="btn btn-danger" onClick={handleAddExpense}>Çıkış Yap</button></div>
          </div>
        </div>
      )}

      {/* Lost Item Modal */}
      {showAddLost && (
        <div className="modal-overlay" onClick={() => setShowAddLost(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>🔍 Kayıp Eşya Ekle</h3><button className="modal-close" onClick={() => setShowAddLost(false)}><X size={18} /></button></div>
            <div className="form-group"><label className="form-label">Eşya Tanımı *</label><input className="input" value={lostForm.item} onChange={e => setLostForm({...lostForm, item: e.target.value})} placeholder="Örn: Siyah deri cüzdan, iPhone 12" /></div>
            <div className="form-group"><label className="form-label">Bulunan Yer</label><input className="input" value={lostForm.location} onChange={e => setLostForm({...lostForm, location: e.target.value})} placeholder="Örn: Masa 5, Dış mekan" /></div>
            <div className="form-group"><label className="form-label">İletişim Notu</label><input className="input" value={lostForm.contactInfo} onChange={e => setLostForm({...lostForm, contactInfo: e.target.value})} placeholder="Müşteri aradıysa no vb." /></div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setShowAddLost(false)}>İptal</button><button className="btn btn-primary" onClick={handleAddLost}>Kaydet</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
