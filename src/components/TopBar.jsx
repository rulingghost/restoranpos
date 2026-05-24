import { useState, useEffect } from 'react';
import { useStore } from '../store/StoreContext';
import { Bell, Maximize2, X, Wifi, WifiOff } from 'lucide-react';

const roleLabels = { admin: 'Yönetici', kasiyer: 'Kasiyer', garson: 'Garson', mutfak: 'Mutfak' };
const roleColors = { admin: '#ef4444', kasiyer: '#3b82f6', garson: '#10b981', mutfak: '#f59e0b' };

export default function TopBar({ title }) {
  const { state, dispatch } = useStore();
  const [showNotif, setShowNotif] = useState(false);
  const [time, setTime] = useState(new Date());
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    const onlineHandler = () => setOnline(true);
    const offlineHandler = () => setOnline(false);
    window.addEventListener('online', onlineHandler);
    window.addEventListener('offline', offlineHandler);
    return () => { clearInterval(timer); window.removeEventListener('online', onlineHandler); window.removeEventListener('offline', offlineHandler); };
  }, []);

  const formattedTime = time.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = time.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' });
  const unreadCount = state.notifications?.filter(n => !n.read).length || 0;
  const role = state.currentUser?.role || 'admin';

  return (
    <div className="top-bar">
      <div className="top-bar-left">
        <h2>{title}</h2>
        <span className={`badge-status ${online ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: 11 }}>
          {online ? <><Wifi size={12}/> Çevrimiçi</> : <><WifiOff size={12}/> Çevrimdışı</>}
        </span>
      </div>
      <div className="top-bar-right">
        <span className="top-bar-clock">{formattedDate} • {formattedTime}</span>

        <div style={{ position: 'relative' }}>
          <button className="top-bar-btn" onClick={() => { setShowNotif(!showNotif); if (!showNotif) dispatch({ type: 'MARK_NOTIFICATIONS_READ' }); }}>
            <Bell size={18}/>
            {unreadCount > 0 && <span className="notification-dot"></span>}
          </button>
          {showNotif && (
            <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 8, width: 320, maxHeight: 400, overflow: 'auto', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)', zIndex: 1000 }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>Bildirimler</span>
                <button onClick={() => setShowNotif(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={16}/></button>
              </div>
              {(!state.notifications || state.notifications.length === 0)
                ? <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Bildirim yok</div>
                : state.notifications.slice(0, 20).map(n => (
                  <div key={n.id} style={{ padding: '10px 16px', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                    <div style={{ fontWeight: n.read ? 400 : 600 }}>{n.message}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{new Date(n.time).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                ))
              }
            </div>
          )}
        </div>

        <button className="top-bar-btn" title="Tam Ekran" onClick={() => {
          if (!document.fullscreenElement) document.documentElement.requestFullscreen();
          else document.exitFullscreen();
        }}><Maximize2 size={18}/></button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8, padding: '4px 12px 4px 4px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg, ${roleColors[role]}, ${roleColors[role]}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>
            {state.currentUser?.name?.charAt(0) || 'A'}
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>{state.currentUser?.name}</div>
            <div style={{ fontSize: 10, color: roleColors[role], fontWeight: 600 }}>{roleLabels[role]}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
