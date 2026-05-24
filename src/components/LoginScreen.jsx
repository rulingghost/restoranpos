import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { LogIn, Shield, ShieldCheck, ChefHat, UtensilsCrossed, Wifi } from 'lucide-react';

const roleInfo = {
  admin: { label: 'Yönetici', desc: 'Tüm yetkilere sahip', color: '#ef4444', icon: '👑' },
  kasiyer: { label: 'Kasiyer', desc: 'Sipariş, ödeme, raporlar', color: '#3b82f6', icon: '💰' },
  garson: { label: 'Garson', desc: 'Masa ve sipariş yönetimi', color: '#10b981', icon: '🍽️' },
  mutfak: { label: 'Mutfak', desc: 'Sadece mutfak ekranı', color: '#f59e0b', icon: '👨‍🍳' },
};

export default function LoginScreen({ onLogin }) {
  const { state } = useStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const handleNum = (n) => { if (pin.length < 4) setPin(pin + n); };
  const handleClear = () => setPin('');
  const handleBack = () => { setPin(p => p.slice(0, -1)); };

  const handleSubmit = () => {
    const user = state.staff.find(s => s.pin === pin && s.active);
    if (user) {
      onLogin(user);
    } else {
      setError('Geçersiz PIN kodu');
      setShake(true);
      setTimeout(() => { setShake(false); setError(''); }, 1500);
      setPin('');
    }
  };

  const handleQuickLogin = (user) => {
    setSelectedUser(user);
    setPin('');
  };

  // Auto-submit when 4 digits entered
  if (pin.length === 4 && !error) {
    setTimeout(() => handleSubmit(), 100);
  }

  return (
    <div style={{
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0a0e1a 0%, #1a1040 50%, #0a0e1a 100%)',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)', top: '-10%', left: '-5%' }} />
      <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)', bottom: '-5%', right: '-5%' }} />

      <div style={{ display: 'flex', gap: 32, alignItems: 'stretch', animation: 'slideUp 0.6s ease' }}>
        {/* Staff list */}
        <div style={{
          background: 'rgba(17, 24, 39, 0.6)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20,
          padding: 28, width: 280,
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)' }}>👥 Personel Seç</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {state.staff.filter(s => s.active).map(user => {
              const ri = roleInfo[user.role];
              const isSelected = selectedUser?.id === user.id;
              return (
                <button key={user.id} onClick={() => handleQuickLogin(user)} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                  borderRadius: 12, border: `2px solid ${isSelected ? ri.color : 'rgba(255,255,255,0.06)'}`,
                  background: isSelected ? `${ri.color}15` : 'rgba(255,255,255,0.03)',
                  cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left', width: '100%',
                  fontFamily: 'Inter',
                }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: `linear-gradient(135deg, ${ri.color}, ${ri.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800, color: 'white', flexShrink: 0 }}>
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9' }}>{user.name}</div>
                    <div style={{ fontSize: 11, color: ri.color, fontWeight: 600 }}>{ri.icon} {ri.label}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* PIN pad */}
        <div style={{
          background: 'rgba(17, 24, 39, 0.8)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(99,102,241,0.2)', borderRadius: 20,
          padding: 32, width: 340, textAlign: 'center',
          animation: shake ? 'shake 0.5s ease' : 'none',
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: 14,
            background: 'linear-gradient(135deg, #6366f1, #a855f7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px', fontSize: 28, fontWeight: 900, color: 'white',
            boxShadow: '0 8px 32px rgba(99,102,241,0.3)',
          }}>R</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 2 }}>Resto<span style={{ color: '#6366f1' }}>POS</span></h1>
          <p style={{ color: '#64748b', fontSize: 13, marginBottom: 6 }}>
            {selectedUser ? `${selectedUser.name} — PIN girin` : 'PIN kodunuzu girin'}
          </p>
          {selectedUser && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, background: `${roleInfo[selectedUser.role].color}20`, color: roleInfo[selectedUser.role].color, fontSize: 12, fontWeight: 600, marginBottom: 12 }}>
              {roleInfo[selectedUser.role].icon} {roleInfo[selectedUser.role].label} — {roleInfo[selectedUser.role].desc}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 20 }}>
            {[0,1,2,3].map(i => (
              <div key={i} style={{
                width: 44, height: 44, borderRadius: 10,
                border: `2px solid ${pin.length > i ? '#6366f1' : '#2a3550'}`,
                background: pin.length > i ? 'rgba(99,102,241,0.15)' : '#0f1629',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, fontWeight: 800, transition: 'all 0.15s',
              }}>{pin.length > i ? '●' : ''}</div>
            ))}
          </div>

          {error && <p style={{ color: '#ef4444', fontSize: 13, marginBottom: 8, fontWeight: 600 }}>{error}</p>}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
            {[1,2,3,4,5,6,7,8,9].map(n => (
              <button key={n} onClick={() => handleNum(String(n))} style={{
                height: 52, borderRadius: 10, border: '1px solid #2a3550',
                background: '#1a2235', color: '#f1f5f9', fontSize: 20, fontWeight: 700,
                cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'Inter',
              }}
              onMouseOver={e => { e.target.style.background = '#6366f1'; e.target.style.borderColor = '#6366f1'; }}
              onMouseOut={e => { e.target.style.background = '#1a2235'; e.target.style.borderColor = '#2a3550'; }}
              >{n}</button>
            ))}
            <button onClick={handleClear} style={{ height: 52, borderRadius: 10, border: '1px solid #2a3550', background: '#1a2235', color: '#ef4444', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter' }}>SİL</button>
            <button onClick={() => handleNum('0')} style={{ height: 52, borderRadius: 10, border: '1px solid #2a3550', background: '#1a2235', color: '#f1f5f9', fontSize: 20, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter' }}>0</button>
            <button onClick={handleBack} style={{ height: 52, borderRadius: 10, border: '1px solid #2a3550', background: '#1a2235', color: '#f59e0b', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter' }}>← GERİ</button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#475569', fontSize: 11, marginTop: 8 }}>
            <Wifi size={12}/> Ağ üzerinden erişilebilir
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  );
}
