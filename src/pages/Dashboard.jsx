import { useStore } from '../store/StoreContext';
import { TrendingUp, ShoppingCart, DollarSign, UtensilsCrossed, Clock, ArrowUpRight, ChefHat, Plus, Package, Users, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#a855f7', '#3b82f6'];

export default function Dashboard({ setActivePage }) {
  const { state } = useStore();
  const { tables, completedOrders, kitchenOrders, settings, products, staff, customers } = state;
  const cur = settings.currency;

  const occupiedTables = tables.filter(t => t.status === 'occupied').length;
  const reservedTables = tables.filter(t => t.status === 'reserved').length;
  const todayOrders = completedOrders.filter(o => new Date(o.time).toDateString() === new Date().toDateString());
  const todaySales = todayOrders.reduce((s, o) => s + o.total, 0);
  const pendingKitchen = kitchenOrders.filter(o => o.status === 'new').length;
  const activeTotals = tables.filter(t => t.order).reduce((s, t) => s + t.order.items.reduce((ss, i) => ss + (i.price + (i.extrasTotal || 0)) * i.qty, 0), 0);

  // Yesterday comparison
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayOrders = completedOrders.filter(o => new Date(o.time).toDateString() === yesterday.toDateString());
  const yesterdaySales = yesterdayOrders.reduce((s, o) => s + o.total, 0);
  const salesGrowth = yesterdaySales > 0 ? ((todaySales - yesterdaySales) / yesterdaySales * 100).toFixed(1) : 0;

  const hourlyData = Array.from({ length: 16 }, (_, i) => {
    const hour = i + 7;
    return { hour: `${hour}`, tutar: todayOrders.filter(o => new Date(o.time).getHours() === hour).reduce((s, o) => s + o.total, 0) };
  });

  const paymentData = [
    { name: 'Nakit', value: todayOrders.filter(o => o.paymentMethod === 'cash').reduce((s, o) => s + o.total, 0) || 1 },
    { name: 'Kart', value: todayOrders.filter(o => o.paymentMethod === 'card').reduce((s, o) => s + o.total, 0) || 1 },
  ];

  // Top products today
  const productMap = {};
  todayOrders.forEach(o => o.items.forEach(item => {
    if (!productMap[item.name]) productMap[item.name] = { name: item.name, qty: 0, emoji: item.emoji };
    productMap[item.name].qty += item.qty;
  }));
  const topProducts = Object.values(productMap).sort((a, b) => b.qty - a.qty).slice(0, 5);

  // Low stock check
  const inventory = JSON.parse(localStorage.getItem('restopos_inventory') || '[]');
  const lowStockCount = inventory.filter(i => i.stock <= i.minStock).length;

  // Top Waiter
  const staffSales = {};
  todayOrders.forEach(o => {
    if (!staffSales[o.staff]) staffSales[o.staff] = 0;
    staffSales[o.staff] += o.total;
  });
  const topWaiter = Object.entries(staffSales).sort((a, b) => b[1] - a[1])[0] || ['Yok', 0];

  return (
    <div>
      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={() => setActivePage('pos')}><Plus size={16}/> Yeni Sipariş</button>
        <button className="btn btn-ghost" onClick={() => setActivePage('tables')}><UtensilsCrossed size={16}/> Masalar</button>
        <button className="btn btn-ghost" onClick={() => setActivePage('kitchen')} style={pendingKitchen > 0 ? { borderColor: 'var(--danger)', color: 'var(--danger)' } : {}}>
          <ChefHat size={16}/> Mutfak {pendingKitchen > 0 && `(${pendingKitchen})`}
        </button>
        <button className="btn btn-ghost" onClick={() => setActivePage('reports')}><BarChart3 size={16}/> Raporlar</button>
        {lowStockCount > 0 && <button className="btn btn-ghost" onClick={() => setActivePage('inventory')} style={{ borderColor: 'var(--warning)', color: 'var(--warning)' }}>
          <Package size={16}/> ⚠️ {lowStockCount} Düşük Stok
        </button>}
      </div>

      <div className="stats-grid">
        <div className="stat-card" onClick={() => setActivePage('reports')} style={{ cursor: 'pointer' }}>
          <div className="stat-info">
            <h3>{cur}{todaySales.toLocaleString('tr-TR', { minimumFractionDigits: 0 })}</h3>
            <p>Bugünkü Satış</p>
            <div className={`stat-change ${Number(salesGrowth) >= 0 ? 'up' : 'down'}`}>
              <ArrowUpRight size={14}/> {salesGrowth > 0 ? '+' : ''}{salesGrowth}% düne göre
            </div>
          </div>
          <div className="stat-icon green"><DollarSign size={24}/></div>
        </div>
        <div className="stat-card" onClick={() => setActivePage('tables')} style={{ cursor: 'pointer' }}>
          <div className="stat-info">
            <h3>{occupiedTables}/{tables.length}</h3>
            <p>Dolu Masa</p>
            <div className="stat-change up">{reservedTables > 0 && `${reservedTables} rezerve • `}{cur}{activeTotals.toFixed(0)} açık</div>
          </div>
          <div className="stat-icon blue"><UtensilsCrossed size={24}/></div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <h3>{todayOrders.length}</h3>
            <p>Bugün Sipariş</p>
            <div className="stat-change up">Ort: {cur}{todayOrders.length > 0 ? (todaySales / todayOrders.length).toFixed(0) : '0'}</div>
          </div>
          <div className="stat-icon purple"><ShoppingCart size={24}/></div>
        </div>
        <div className="stat-card" onClick={() => setActivePage('kitchen')} style={{ cursor: 'pointer' }}>
          <div className="stat-info">
            <h3 style={pendingKitchen > 0 ? { color: 'var(--danger)' } : {}}>{pendingKitchen}</h3>
            <p>Mutfak Bekleyen</p>
            {pendingKitchen > 0 && <div className="stat-change down"><Clock size={14}/> Acil!</div>}
          </div>
          <div className="stat-icon orange"><ChefHat size={24}/></div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><div className="card-title">📊 Saatlik Satış</div></div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyData}>
                <defs><linearGradient id="colorTutar" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                <XAxis dataKey="hour" stroke="var(--text-muted)" fontSize={11}/>
                <YAxis stroke="var(--text-muted)" fontSize={11}/>
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} formatter={v => [`${cur}${v}`, 'Tutar']}/>
                <Area type="monotone" dataKey="tutar" stroke="#6366f1" strokeWidth={2} fill="url(#colorTutar)"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">💳 Ödeme & Popüler</div></div>
          <div style={{ display: 'flex', height: 260 }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paymentData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                    {paymentData.map((_, i) => <Cell key={i} fill={COLORS[i]}/>)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} formatter={v => [`${cur}${v}`, '']}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ width: 140, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>🏆 Bugün En Çok</div>
              {topProducts.length > 0 ? topProducts.map((p, i) => (
                <div key={i} style={{ fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
                  <span>{p.emoji} {p.name}</span>
                  <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{p.qty}</span>
                </div>
              )) : <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Veri yok</div>}
            </div>
          </div>
        </div>
      </div>

      {/* System Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => setActivePage('menu')}>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{products.length}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Menüde Ürün</div>
        </div>
        <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => setActivePage('staff')}>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{staff.length}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Personel</div>
        </div>
        <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => setActivePage('customers')}>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{customers.length}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Müşteri</div>
        </div>
        <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => setActivePage('reports')}>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent)', marginTop: 4 }}>{topWaiter[0]}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Günün Elemanı ({cur}{topWaiter[1].toFixed(0)})</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">📋 Son Siparişler</div><button className="btn btn-ghost btn-sm" onClick={() => setActivePage('reports')}>Tümü</button></div>
        {completedOrders.length > 0 ? (
          <div className="table-container">
            <table>
              <thead><tr><th>#</th><th>Masa</th><th>Ürünler</th><th>Tutar</th><th>Ödeme</th><th>Saat</th></tr></thead>
              <tbody>
                {completedOrders.slice(0, 6).map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 600 }}>#{String(o.id).slice(-4)}</td>
                    <td>{o.tableName}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>{o.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</td>
                    <td style={{ fontWeight: 700, color: 'var(--success)' }}>{cur}{o.total.toFixed(2)}</td>
                    <td><span className={`badge-status ${o.paymentMethod === 'cash' ? 'badge-success' : 'badge-info'}`}>{o.paymentMethod === 'cash' ? 'Nakit' : 'Kart'}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(o.time).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state"><ShoppingCart size={48}/><h3>Henüz sipariş yok</h3><p>Bugün tamamlanan siparişler burada görünecek</p></div>
        )}
      </div>
    </div>
  );
}
