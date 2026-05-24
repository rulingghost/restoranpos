import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { StoreProvider, useStore } from './store/StoreContext';
import LoginScreen from './components/LoginScreen';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import Tables from './pages/Tables';
import POS from './pages/POS';
import Menu from './pages/Menu';
import Kitchen from './pages/Kitchen';
import Reports from './pages/Reports';
import Staff from './pages/Staff';
import Customers from './pages/Customers';
import Inventory from './pages/Inventory';
import Settings from './pages/Settings';
import CashRegister from './pages/CashRegister';
import AdminLogs from './pages/AdminLogs';
import LicenseScreen from './components/LicenseScreen';
import LandingPage from './pages/LandingPage';

// Role permissions: which pages each role can access
const rolePages = {
  admin: ['dashboard', 'tables', 'pos', 'menu', 'kitchen', 'reports', 'cash_register', 'staff', 'customers', 'inventory', 'settings', 'admin_logs'],
  kasiyer: ['dashboard', 'pos', 'tables', 'cash_register', 'reports', 'customers'],
  garson: ['tables', 'pos', 'kitchen'],
  mutfak: ['kitchen'],
};

const allPages = {
  dashboard: { component: Dashboard, title: 'Dashboard' },
  tables: { component: Tables, title: 'Masa Yönetimi' },
  pos: { component: POS, title: 'Sipariş Al' },
  menu: { component: Menu, title: 'Menü Yönetimi' },
  kitchen: { component: Kitchen, title: 'Mutfak Ekranı' },
  reports: { component: Reports, title: 'Raporlar & İptaller' },
  cash_register: { component: CashRegister, title: 'Kasa & Kayıp Eşya' },
  staff: { component: Staff, title: 'Personel' },
  customers: { component: Customers, title: 'Müşteriler' },
  inventory: { component: Inventory, title: 'Stok Yönetimi' },
  settings: { component: Settings, title: 'Ayarlar' },
  admin_logs: { component: AdminLogs, title: 'Sistem Logları' },
};

// Demo kullanıcı
const demoUser = { id: 0, name: 'Demo Kullanıcı', role: 'admin', pin: '0000', active: true };

function AppContent() {
  const { state, dispatch } = useStore();
  const [loggedIn, setLoggedIn] = useState(false);
  const [activePage, setActivePage] = useState(null);
  const [isDemo, setIsDemo] = useState(false);

  // Demo mode check
  useEffect(() => {
    const demoFlag = sessionStorage.getItem('restopos_demo');
    if (demoFlag === 'true') {
      setIsDemo(true);
      dispatch({ type: 'SET_USER', payload: demoUser });
      setLoggedIn(true);
      setActivePage('dashboard');
      sessionStorage.removeItem('restopos_demo');
    }
  }, [dispatch]);

  const handleLogin = (user) => {
    dispatch({ type: 'SET_USER', payload: user });
    setLoggedIn(true);
    const pages = rolePages[user.role] || ['dashboard'];
    setActivePage(pages[0]);
  };

  const handleLogout = useCallback(() => {
    setLoggedIn(false);
    setIsDemo(false);
    dispatch({ type: 'SET_USER', payload: null });
  }, [dispatch]);

  // Auto-logout after 10 minutes of inactivity
  useEffect(() => {
    if (!loggedIn) return;
    let timeout;
    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        handleLogout();
        dispatch({ type: 'MARK_NOTIFICATIONS_READ' });
      }, 10 * 60 * 1000);
    };
    
    resetTimer();
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(e => document.addEventListener(e, resetTimer));
    
    return () => {
      clearTimeout(timeout);
      events.forEach(e => document.removeEventListener(e, resetTimer));
    };
  }, [loggedIn, handleLogout, dispatch]);

  if (!loggedIn) return <LoginScreen onLogin={handleLogin} />;

  const userRole = state.currentUser?.role || 'admin';
  const allowedPages = rolePages[userRole] || [];

  if (!allowedPages.includes(activePage)) {
    setActivePage(allowedPages[0]);
    return null;
  }

  const CurrentPage = allPages[activePage]?.component || Dashboard;
  const pageTitle = allPages[activePage]?.title || 'Dashboard';

  return (
    <div className="app-layout">
      {isDemo && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999,
          background: 'linear-gradient(90deg, #f59e0b, #ef4444)',
          color: 'white', textAlign: 'center', padding: '6px',
          fontSize: 13, fontWeight: 700, letterSpacing: 0.5,
        }}>
          🎮 DEMO MODU — Veriler kaydedilmez. &nbsp;
          <button onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)', color: 'white', borderRadius: 6, padding: '2px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
            Çıkış
          </button>
        </div>
      )}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={handleLogout}
        allowedPages={allowedPages}
        style={isDemo ? { marginTop: 32 } : {}}
      />
      <div className="main-content" style={isDemo ? { marginTop: 32 } : {}}>
        <TopBar title={pageTitle} />
        {activePage === 'pos' ? (
          <CurrentPage setActivePage={(p) => {
            if (allowedPages.includes(p)) setActivePage(p);
          }} />
        ) : (
          <div className="page-content">
            <CurrentPage setActivePage={(p) => {
              if (allowedPages.includes(p)) setActivePage(p);
            }} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/site" element={<LandingPage />} />
          <Route path="/*" element={<AppContent />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
