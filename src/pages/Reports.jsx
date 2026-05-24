import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { DollarSign, ShoppingCart, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#a855f7', '#3b82f6', '#ec4899', '#14b8a6'];

export default function Reports() {
  const { state, dispatch } = useStore();
  const [period, setPeriod] = useState('today');
  const [activeTab, setActiveTab] = useState('sales');
  const [showRefund, setShowRefund] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const cur = state.settings.currency;

  const filterByPeriod = (orders) => {
    const now = new Date();
    return orders.filter(o => {
      const d = new Date(o.time);
      if (period === 'today') return d.toDateString() === now.toDateString();
      if (period === 'week') { const w = new Date(); w.setDate(w.getDate() - 7); return d >= w; }
      if (period === 'month') { const m = new Date(); m.setMonth(m.getMonth() - 1); return d >= m; }
      return true;
    });
  };

  const orders = filterByPeriod(state.completedOrders);
  const canceled = filterByPeriod(state.canceledOrders || []);
  const totalSales = orders.reduce((s, o) => s + o.total, 0);
  const cashSales = orders.filter(o => o.paymentMethod === 'cash').reduce((s, o) => s + o.total, 0);
  const cardSales = orders.filter(o => o.paymentMethod === 'card').reduce((s, o) => s + o.total, 0);
  const avgOrder = orders.length > 0 ? totalSales / orders.length : 0;

  const productMap = {};
  orders.forEach(o => o.items.forEach(item => {
    if (!productMap[item.name]) productMap[item.name] = { name: item.name, qty: 0, total: 0 };
    productMap[item.name].qty += item.qty;
    productMap[item.name].total += (item.price + (item.extrasTotal || 0)) * item.qty;
  }));
  const topProducts = Object.values(productMap).sort((a, b) => b.qty - a.qty).slice(0, 10);

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const dayOrders = state.completedOrders.filter(o => new Date(o.time).toDateString() === d.toDateString());
    return { day: d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric' }), tutar: dayOrders.reduce((s, o) => s + o.total, 0), siparis: dayOrders.length };
  });

  const paymentData = [
    { name: 'Nakit', value: cashSales || 1 },
    { name: 'Kart', value: cardSales || 1 },
  ];

  const exportCSV = () => {
    const dataToExport = activeTab === 'sales' ? orders : canceled;
    const rows = [['#', 'Masa', 'Tutar', 'Durum', 'Personel', 'Tarih'].join(',')];
    dataToExport.forEach(o => rows.push([o.id, o.tableName, (o.total || 0).toFixed(2), activeTab === 'sales' ? o.paymentMethod : o.reason, o.staff, new Date(o.time).toLocaleString('tr-TR')].join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `rapor_${activeTab}_${period}.csv`; a.click();
  };

  const handleRefund = () => {
    dispatch({ type: 'REFUND_ORDER', payload: { orderId: showRefund.id, reason: refundReason || 'Belirtilmedi' } });
    setShowRefund(null);
    setRefundReason('');
  };

  const monthlyData = Object.entries(state.monthlyStats || {}).map(([month, data]) => ({
    month,
    tutar: data.total,
    siparis: data.count,
    nakit: data.cash,
    kart: data.card
  })).sort((a, b) => b.month.localeCompare(a.month));

  return (
    <div>
      <div className="tabs">
        <button className={`tab ${activeTab === 'sales' ? 'active' : ''}`} onClick={() => setActiveTab('sales')}>Satışlar</button>
        <button className={`tab ${activeTab === 'cancellations' ? 'active' : ''}`} onClick={() => setActiveTab('cancellations')}>İptal ve İadeler</button>
        <button className={`tab ${activeTab === 'monthly' ? 'active' : ''}`} onClick={() => setActiveTab('monthly')}>Aylık Ciro</button>
      </div>

      {activeTab !== 'monthly' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button className={`tab ${period === 'today' ? 'active' : ''}`} onClick={() => setPeriod('today')}>Bugün</button>
            <button className={`tab ${period === 'week' ? 'active' : ''}`} onClick={() => setPeriod('week')}>Bu Hafta</button>
            <button className={`tab ${period === 'month' ? 'active' : ''}`} onClick={() => setPeriod('month')}>Bu Ay</button>
            <button className={`tab ${period === 'all' ? 'active' : ''}`} onClick={() => setPeriod('all')}>Tümü</button>
          </div>
          <button className="btn btn-ghost" onClick={exportCSV}><Download size={16} /> CSV İndir</button>
        </div>
      )}

      {activeTab !== 'monthly' && (
        <>
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-info"><h3>{cur}{totalSales.toFixed(0)}</h3><p>Toplam Satış</p></div><div className="stat-icon green"><DollarSign size={24} /></div></div>
            <div className="stat-card"><div className="stat-info"><h3>{orders.length}</h3><p>Sipariş</p></div><div className="stat-icon blue"><ShoppingCart size={24} /></div></div>
            <div className="stat-card"><div className="stat-info"><h3>{cur}{avgOrder.toFixed(0)}</h3><p>Ort. Sipariş</p></div><div className="stat-icon purple"><DollarSign size={24} /></div></div>
            <div className="stat-card"><div className="stat-info"><h3>{cur}{cashSales.toFixed(0)} / {cur}{cardSales.toFixed(0)}</h3><p>Nakit / Kart</p></div><div className="stat-icon orange"><DollarSign size={24} /></div></div>
          </div>

          <div className="grid-2" style={{ marginBottom: 24 }}>
            <div className="card">
              <div className="card-header"><div className="card-title">📈 Son 7 Gün</div></div>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={last7}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} />
                    <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                    <Line type="monotone" dataKey="tutar" stroke="var(--accent)" strokeWidth={3} dot={{ fill: 'var(--accent)' }} name="Tutar" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">🏆 En Çok Satanlar</div></div>
              <div style={{ height: 260 }}>
                {topProducts.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topProducts} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis type="number" stroke="var(--text-muted)" fontSize={11} />
                      <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={11} width={110} />
                      <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                      <Bar dataKey="qty" fill="var(--success)" radius={[0, 4, 4, 0]} name="Adet" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <div className="empty-state"><p>Veri yok</p></div>}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'monthly' && (
        <div className="card">
          <div className="card-header"><div className="card-title">📅 Tüm Zamanların Aylık Ciro Geçmişi</div></div>
          {monthlyData.length === 0 ? (
            <div className="empty-state"><ShoppingCart size={48} /><h3>Henüz veri yok</h3><p>Satış yapıldıkça aylar burada listelenecek</p></div>
          ) : (
            <>
              <div style={{ height: 300, marginBottom: 24 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[...monthlyData].reverse()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} />
                    <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                    <Bar dataKey="tutar" fill="var(--accent)" radius={[4, 4, 0, 0]} name="Ciro" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="table-container">
                <table>
                  <thead><tr><th>Ay (Yıl-Ay)</th><th>Ciro</th><th>Sipariş Sayısı</th><th>Nakit / Kart</th></tr></thead>
                  <tbody>
                    {monthlyData.map(m => (
                      <tr key={m.month}>
                        <td style={{ fontWeight: 600 }}>{m.month}</td>
                        <td style={{ fontWeight: 700, color: 'var(--success)' }}>{cur}{m.tutar.toFixed(2)}</td>
                        <td>{m.siparis} Adet</td>
                        <td><span className="badge-status badge-success">Nakit: {cur}{m.nakit.toFixed(0)}</span> <span className="badge-status badge-info">Kart: {cur}{m.kart.toFixed(0)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'sales' && (
        <div className="card">
          <div className="card-header"><div className="card-title">📋 Sipariş Geçmişi</div></div>
          {orders.length === 0 ? (
            <div className="empty-state"><ShoppingCart size={48} /><h3>Sipariş kaydı yok</h3></div>
          ) : (
            <div className="table-container">
              <table>
                <thead><tr><th>#</th><th>Masa</th><th>Ürünler</th><th>Tutar</th><th>Ödeme</th><th>Personel</th><th>Tarih</th><th>İşlem</th></tr></thead>
                <tbody>
                  {orders.slice(0, 50).map(o => (
                    <tr key={o.id}>
                      <td>#{String(o.id).slice(-4)}</td>
                      <td>{o.tableName}</td>
                      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {o.items.map(i => `${i.qty}x ${i.name}${i.extras?.length ? ` (+${i.extras.length})` : ''}`).join(', ')}
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--success)' }}>{cur}{o.total.toFixed(2)}</td>
                      <td><span className={`badge-status ${o.paymentMethod === 'cash' ? 'badge-success' : 'badge-info'}`}>{o.paymentMethod === 'cash' ? 'Nakit' : 'Kart'}</span></td>
                      <td>{o.staff}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(o.time).toLocaleString('tr-TR')}</td>
                      <td>
                        <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => setShowRefund(o)}>İade Et</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'cancellations' && (
        <div className="card">
          <div className="card-header"><div className="card-title">❌ İptal ve İade Edilen Siparişler</div></div>
          {canceled.length === 0 ? (
            <div className="empty-state"><h3>İptal kaydı yok</h3></div>
          ) : (
            <div className="table-container">
              <table>
                <thead><tr><th>#</th><th>Masa</th><th>Ürünler</th><th>Sebep</th><th>Personel</th><th>Tarih</th></tr></thead>
                <tbody>
                  {canceled.map(o => (
                    <tr key={o.id}>
                      <td>#{String(o.id).slice(-4)}</td>
                      <td>{o.tableName}</td>
                      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {o.items?.map(i => `${i.qty}x ${i.name}`).join(', ')}
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--danger)' }}>{o.reason}</td>
                      <td>{o.staff}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(o.time).toLocaleString('tr-TR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Refund Modal */}
      {showRefund && (
        <div className="modal-overlay" onClick={() => setShowRefund(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header"><h3>⚠️ İade İşlemi</h3><button className="modal-close" onClick={() => setShowRefund(null)}>✕</button></div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Bu sipariş tutarı ({cur}{showRefund.total.toFixed(2)}) iade edilecek ve satışlardan düşülecektir. İşlem loglanacaktır.</p>
            <div className="form-group">
              <label className="form-label">İade Sebebi</label>
              <input className="input" value={refundReason} onChange={e => setRefundReason(e.target.value)} placeholder="Şikayet, hatalı ürün vb." autoFocus />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowRefund(null)}>Vazgeç</button>
              <button className="btn btn-danger" onClick={handleRefund} disabled={!refundReason}>İadeyi Tamamla</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
