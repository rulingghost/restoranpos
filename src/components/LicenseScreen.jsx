import { useState, useEffect } from 'react';
import { Shield, Mail, AlertCircle } from 'lucide-react';

const ipcRenderer = window?.require?.('electron')?.ipcRenderer || null;
const LICENSE_API = 'https://restoran-pos-hazel.vercel.app/licenses.json';

export default function LicenseScreen({ onValidated }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | checking | done
  const [showDemo, setShowDemo] = useState(false);

  const handleDemo = () => {
    onValidated('demo@restopos.com');
  };

  // Uygulama açılınca önceden kayıtlı email varsa ONLİNE KONTROL YAP
  useEffect(() => {
    const savedEmail = localStorage.getItem('restopos_licensed_email');
    const savedUntil = localStorage.getItem('restopos_license_until');
    if (!savedEmail || !savedUntil) return;

    // Süresi geçmişse sil, giriş ekranına düş
    if (new Date(savedUntil) <= new Date()) {
      localStorage.removeItem('restopos_licensed_email');
      localStorage.removeItem('restopos_license_until');
      return;
    }

    // Süresi geçmemişse online kontrol et
    setStatus('checking');
    setEmail(savedEmail);
    checkLicense(savedEmail)
      .then(result => {
        if (result.valid) {
          onValidated(savedEmail);
        } else {
          // Online kontrol geçersiz dedi - oturumu kapat
          localStorage.removeItem('restopos_licensed_email');
          localStorage.removeItem('restopos_license_until');
          setError(result.reason || 'Lisansınız iptal edilmiş veya süresi dolmuş.');
          setStatus('idle');
        }
      })
      .catch(() => {
        // İnternet yok - offline modda devam et (önceden onaylanmış)
        onValidated(savedEmail);
      });
  }, []); // eslint-disable-line

  async function checkLicense(emailToCheck) {
    if (ipcRenderer) {
      // Electron ortamı - Vercel API güvenli sorgu (IPC üzerinden)
      return await ipcRenderer.invoke('check-license', emailToCheck);
    } else {
      // Tarayıcı ortamı (geliştirme)
      const res = await fetch(LICENSE_API);
      const licenses = await res.json();
      const now = new Date();
      const found = licenses.find(l =>
        l.email?.toLowerCase() === emailToCheck.toLowerCase() &&
        l.active === true &&
        new Date(l.expireDate) > now
      );
      return found
        ? { valid: true, expireDate: found.expireDate }
        : { valid: false, reason: 'Bu Gmail için aktif lisans bulunamadı.' };
    }
  }

  const handleValidate = async () => {
    if (!email || !email.includes('@')) {
      setError('Lütfen geçerli bir Gmail adresi girin.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await checkLicense(email.trim().toLowerCase());

      if (result.valid) {
        localStorage.setItem('restopos_licensed_email', email.trim().toLowerCase());
        localStorage.setItem('restopos_license_until', result.expireDate || '2099-01-01');
        onValidated(email.trim().toLowerCase());
      } else {
        localStorage.removeItem('restopos_licensed_email');
        localStorage.removeItem('restopos_license_until');
        setError(result.reason || 'Bu Gmail adresi için aktif lisans bulunamadı.');
      }
    } catch (err) {
      setError('Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  // Online kontrol yapılırken spinner göster
  if (status === 'checking') {
    return (
      <div style={s.screen}>
        <div style={s.card}>
          <div style={s.iconBox}><Shield size={40} color="#6366f1" /></div>
          <h2 style={s.title}>RestoPOS Pro</h2>
          <p style={s.sub}>Lisans doğrulanıyor...</p>
          <div style={s.spinner} />
        </div>
        <style>{animCSS}</style>
      </div>
    );
  }

  return (
    <div style={s.screen}>
      <div style={s.card}>
        <div style={s.iconBox}><Shield size={40} color="#6366f1" /></div>
        <h2 style={s.title}>RestoPOS Pro</h2>
        <p style={s.sub}>Devam etmek için lisanslı Gmail adresinizi girin.</p>

        <div style={s.inputWrap}>
          <Mail size={18} style={s.inputIcon} />
          <input
            type="email"
            placeholder="ornek@gmail.com"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(null); }}
            onKeyDown={e => e.key === 'Enter' && handleValidate()}
            style={s.input}
            autoFocus
          />
        </div>

        {error && (
          <div style={s.errorBox}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={handleValidate}
          disabled={loading}
          style={{ ...s.btn, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? '⏳ Kontrol ediliyor...' : '🔓 Lisansı Doğrula'}
        </button>

        <p style={s.footer}>
          Lisans almak için{' '}
          <a href="https://restoran-pos-hazel.vercel.app/site" target="_blank" rel="noreferrer" style={{ color: '#6366f1' }}>
            sitemizi ziyaret edin
          </a>
        </p>

        <div style={s.divider}>
          <span>veya</span>
        </div>

        <button
          onClick={handleDemo}
          style={s.demoBtn}
        >
          🎮 Demo Olarak Dene
        </button>
        <p style={{ ...s.footer, marginTop: 8 }}>Demo modunda tüm özellikler test edilebilir. Veriler kaydedilmez.</p>
      </div>
      <style>{animCSS}</style>
    </div>
  );
}

const animCSS = `
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
`;

const s = {
  screen: {
    height: '100vh',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e1e2f 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
  },
  card: {
    background: '#1e293b', border: '1px solid #334155', borderRadius: 16,
    padding: '48px 40px', width: '100%', maxWidth: 420, textAlign: 'center',
    boxShadow: '0 25px 50px rgba(0,0,0,0.5)', animation: 'fadeIn 0.4s ease',
  },
  iconBox: {
    width: 72, height: 72, borderRadius: '50%',
    background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
  },
  title: { color: '#f8fafc', fontSize: 24, fontWeight: 800, marginBottom: 8 },
  sub: { color: '#94a3b8', fontSize: 14, marginBottom: 28, lineHeight: 1.6 },
  inputWrap: { position: 'relative', marginBottom: 16 },
  inputIcon: { position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' },
  input: {
    width: '100%', padding: '14px 14px 14px 44px',
    background: '#0f172a', border: '1px solid #334155',
    borderRadius: 8, color: '#f8fafc', fontSize: 15, outline: 'none',
    boxSizing: 'border-box', fontFamily: 'inherit',
  },
  errorBox: {
    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
    color: '#ef4444', padding: '10px 14px', borderRadius: 8, fontSize: 13,
    display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, textAlign: 'left',
  },
  btn: {
    width: '100%', padding: '14px', background: '#6366f1', color: 'white',
    border: 'none', borderRadius: 8, fontSize: 16, fontWeight: 700,
    fontFamily: 'inherit', marginBottom: 20,
  },
  footer: { color: '#64748b', fontSize: 12 },
  spinner: {
    width: 32, height: 32,
    border: '3px solid rgba(99,102,241,0.2)', borderTop: '3px solid #6366f1',
    borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '20px auto 0',
  },
  divider: {
    display: 'flex', alignItems: 'center', gap: 12,
    color: '#475569', fontSize: 13, margin: '16px 0',
  },
  demoBtn: {
    width: '100%', padding: '12px', background: 'transparent',
    color: '#64748b', border: '1px dashed #334155',
    borderRadius: 8, fontSize: 14, fontWeight: 600,
    fontFamily: 'inherit', cursor: 'pointer', transition: 'all 0.2s',
    marginBottom: 4,
  },
};
