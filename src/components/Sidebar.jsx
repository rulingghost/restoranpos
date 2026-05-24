import { useStore } from '../store/StoreContext';
import {
  LayoutDashboard, UtensilsCrossed, ShoppingCart, BookOpen,
  ChefHat, BarChart3, Users, UserCircle, Settings, LogOut, Package, Wallet, Shield
} from 'lucide-react';

const roleLabels = { admin: 'Yönetici', kasiyer: 'Kasiyer', garson: 'Garson', mutfak: 'Mutfak' };
const roleColors = { admin: '#ef4444', kasiyer: '#3b82f6', garson: '#10b981', mutfak: '#f59e0b' };

const navItems = [
  { section: 'Ana Menü', items: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tables', label: 'Masalar', icon: UtensilsCrossed },
    { id: 'pos', label: 'Sipariş Al', icon: ShoppingCart },
    { id: 'kitchen', label: 'Mutfak', icon: ChefHat, badgeKey: 'kitchenOrders' },
  ]},
  { section: 'Yönetim', items: [
    { id: 'cash_register', label: 'Kasa & Giderler', icon: Wallet },
    { id: 'menu', label: 'Menü Yönetimi', icon: BookOpen },
    { id: 'inventory', label: 'Stok Yönetimi', icon: Package },
    { id: 'reports', label: 'Raporlar', icon: BarChart3 },
  ]},
  { section: 'Sistem', items: [
    { id: 'customers', label: 'Müşteriler', icon: UserCircle },
    { id: 'staff', label: 'Personel', icon: Users },
    { id: 'admin_logs', label: 'Sistem Logları', icon: Shield },
    { id: 'settings', label: 'Ayarlar', icon: Settings },
  ]},
];

export default function Sidebar({ activePage, setActivePage, onLogout, allowedPages = [] }) {
  const { state } = useStore();
  const role = state.currentUser?.role || 'admin';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">R</div>
        <h1>Resto<span>POS</span></h1>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(section => {
          const visibleItems = section.items.filter(item => allowedPages.includes(item.id));
          if (visibleItems.length === 0) return null;
          return (
            <div className="sidebar-section" key={section.section}>
              <div className="sidebar-section-title">{section.section}</div>
              {visibleItems.map(item => {
                const Icon = item.icon;
                const badgeCount = item.badgeKey ? state[item.badgeKey]?.filter(o => o.status === 'new').length : 0;
                return (
                  <button key={item.id} className={`sidebar-link ${activePage === item.id ? 'active' : ''}`}
                    onClick={() => setActivePage(item.id)}>
                    <Icon /><span>{item.label}</span>
                    {badgeCount > 0 && <span className="badge">{badgeCount}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', marginBottom: 8 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg, ${roleColors[role]}, ${roleColors[role]}aa)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, flexShrink: 0 }}>
            {state.currentUser?.name?.charAt(0) || 'A'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{state.currentUser?.name}</div>
            <div style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: roleColors[role], display: 'inline-block' }}></span>
              <span style={{ color: roleColors[role], fontWeight: 600 }}>{roleLabels[role]}</span>
            </div>
          </div>
        </div>
        <button className="sidebar-link" onClick={onLogout} style={{ color: 'var(--danger)' }}>
          <LogOut /><span>Çıkış Yap</span>
        </button>
      </div>
    </aside>
  );
}
