import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const FEATURES = [
  { icon: '🧾', title: 'Hızlı POS', desc: 'Masa bazlı sipariş alma, ödeme, fiş yazdırma. Saniyeler içinde işlem tamamlayın.' },
  { icon: '🍽️', title: 'Masa Yönetimi', desc: '20+ masa, bölge bazlı görünüm, masa taşıma ve birleştirme desteği.' },
  { icon: '👨‍🍳', title: 'Mutfak Ekranı', desc: 'Gerçek zamanlı sipariş takibi. Mutfak ekranında hazır/hazırlanıyor durumu.' },
  { icon: '📦', title: 'Stok Yönetimi', desc: 'Hammadde takibi, alınanlar geçmişi, kritik stok uyarıları.' },
  { icon: '📊', title: 'Gelişmiş Raporlar', desc: 'Günlük/aylık ciro, ödeme yöntemleri, en çok satan ürünler.' },
  { icon: '👥', title: 'Personel & Roller', desc: 'Admin, kasiyer, garson, mutfak rolleri. PIN ile güvenli giriş.' },
  { icon: '💰', title: 'Kasa Yönetimi', desc: 'Kasa açılış/kapanış, gider takibi, kayıp eşya kayıtları.' },
  { icon: '🛡️', title: 'Lisans Sistemi', desc: 'Email tabanlı güvenli lisanslama. Çevrimdışı çalışma desteği.' },
];

const SCREENSHOTS = [
  { label: 'Dashboard', emoji: '📊', color: '#6366f1' },
  { label: 'POS Ekranı', emoji: '🧾', color: '#10b981' },
  { label: 'Mutfak', emoji: '👨‍🍳', color: '#f97316' },
  { label: 'Stok', emoji: '📦', color: '#a855f7' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setActiveFeature(f => (f + 1) % FEATURES.length), 3000);
    return () => clearInterval(interval);
  }, []);

  const handleDemo = () => {
    // Demo modunu aktif et ve uygulamaya yönlendir
    sessionStorage.setItem('restopos_demo', 'true');
    navigate('/');
  };

  const DOWNLOAD_URL = 'https://github.com/gebcagamecilik/restoranpos/releases/latest/download/RestoPOS_Setup_v1.0.exe';

  return (
    <div style={styles.page}>
      {/* NAV */}
      <nav style={{ ...styles.nav, background: scrollY > 50 ? 'rgba(10,10,26,0.95)' : 'transparent', backdropFilter: scrollY > 50 ? 'blur(20px)' : 'none' }}>
        <div style={styles.navInner}>
          <div style={styles.navLogo}>
            <div style={styles.logoIcon}>🍽️</div>
            <span style={styles.logoText}>Resto<span style={{ color: '#6366f1' }}>POS</span></span>
          </div>
          <div style={styles.navLinks}>
            <a href="#features" style={styles.navLink}>Özellikler</a>
            <a href="#pricing" style={styles.navLink}>Fiyatlar</a>
            <a href="#download" style={styles.navLink}>İndir</a>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={handleDemo} style={styles.navDemoBtn}>Demo</button>
            <a href={DOWNLOAD_URL} style={styles.navDownloadBtn}>⬇ İndir</a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={styles.hero}>
        <div style={styles.heroBg}>
          <div style={styles.heroBgOrb1} />
          <div style={styles.heroBgOrb2} />
          <div style={styles.heroBgGrid} />
        </div>
        <div style={styles.heroContent}>
          <div style={styles.heroBadge}>
            <span style={{ color: '#6366f1' }}>✨</span> Türkiye'nin Restoran POS Çözümü
          </div>
          <h1 style={styles.heroTitle}>
            Restoranınızı<br />
            <span style={styles.heroTitleAccent}>Akıllıca Yönetin</span>
          </h1>
          <p style={styles.heroDesc}>
            Masa yönetimi, POS, mutfak ekranı, stok takibi ve çok daha fazlası.<br />
            Tek platformda eksiksiz restoran yönetimi.
          </p>
          <div style={styles.heroCtas}>
            <button onClick={handleDemo} style={styles.ctaPrimary}>
              🎮 Şimdi Demo Dene
              <span style={styles.ctaArrow}>→</span>
            </button>
            <a href={DOWNLOAD_URL} style={styles.ctaSecondary}>
              ⬇ Windows Kurulum İndir
              <span style={{ fontSize: 12, opacity: 0.7 }}>  v1.0 • Ücretsiz Dene</span>
            </a>
          </div>
          <div style={styles.heroStats}>
            {[['20+', 'Masa Desteği'], ['10+', 'Modül'], ['%100', 'Offline Çalışır'], ['7/24', 'Destek']].map(([val, label]) => (
              <div key={label} style={styles.heroStat}>
                <span style={styles.heroStatVal}>{val}</span>
                <span style={styles.heroStatLabel}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* App Preview */}
        <div style={styles.heroPreview}>
          <div style={styles.appMockup}>
            <div style={styles.mockupTopBar}>
              <div style={{ display: 'flex', gap: 6 }}>
                {['#ef4444', '#f59e0b', '#10b981'].map(c => (
                  <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
                ))}
              </div>
              <div style={styles.mockupUrl}>restopos.app</div>
            </div>
            <div style={styles.mockupContent}>
              <div style={styles.mockupSidebar}>
                {['📊', '🍽️', '🧾', '🍕', '👨‍🍳', '📦', '📈'].map((emoji, i) => (
                  <div key={i} style={{ ...styles.mockupNavItem, background: i === 0 ? 'rgba(99,102,241,0.2)' : 'transparent' }}>
                    <span style={{ fontSize: 14 }}>{emoji}</span>
                  </div>
                ))}
              </div>
              <div style={styles.mockupMain}>
                <div style={styles.mockupHeader}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#f1f5f9' }}>Dashboard</div>
                  <div style={{ fontSize: 10, color: '#6366f1' }}>● Canlı</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, padding: 8 }}>
                  {[
                    { label: 'Bugünkü Ciro', val: '₺12,450', color: '#6366f1' },
                    { label: 'Açık Masa', val: '8 / 20', color: '#10b981' },
                    { label: 'Bekleyen Sipariş', val: '5', color: '#f59e0b' },
                    { label: 'Stok Uyarısı', val: '3', color: '#ef4444' },
                  ].map(stat => (
                    <div key={stat.label} style={styles.mockupCard}>
                      <div style={{ fontSize: 9, color: '#94a3b8', marginBottom: 2 }}>{stat.label}</div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: stat.color }}>{stat.val}</div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: '0 8px' }}>
                  <div style={{ fontSize: 9, color: '#64748b', marginBottom: 4 }}>Masa Durumu</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 3 }}>
                    {Array.from({ length: 10 }, (_, i) => (
                      <div key={i} style={{
                        height: 18, borderRadius: 3,
                        background: i < 3 ? 'rgba(239,68,68,0.3)' : i < 7 ? 'rgba(99,102,241,0.3)' : 'rgba(16,185,129,0.2)',
                        border: `1px solid ${i < 3 ? '#ef4444' : i < 7 ? '#6366f1' : '#10b981'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 7, color: '#94a3b8', fontWeight: 700
                      }}>{i + 1}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Floating badges */}
          <div style={{ ...styles.floatingBadge, top: '15%', right: '-5%', animationDelay: '0s' }}>
            <span>✅</span> Sipariş Hazır
          </div>
          <div style={{ ...styles.floatingBadge, bottom: '25%', left: '-8%', animationDelay: '1s', background: 'rgba(16,185,129,0.15)', borderColor: 'rgba(16,185,129,0.3)' }}>
            <span style={{ color: '#10b981' }}>💰</span> ₺1,200 Ödendi
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={styles.section}>
        <div style={styles.sectionBadge}>Özellikler</div>
        <h2 style={styles.sectionTitle}>İhtiyacınız Olan Her Şey</h2>
        <p style={styles.sectionDesc}>Restoranınızı baştan sona yönetmek için eksiksiz araçlar.</p>
        <div style={styles.featuresGrid}>
          {FEATURES.map((f, i) => (
            <div
              key={i}
              style={{
                ...styles.featureCard,
                transform: activeFeature === i ? 'translateY(-4px)' : 'none',
                borderColor: activeFeature === i ? '#6366f1' : 'rgba(255,255,255,0.06)',
                boxShadow: activeFeature === i ? '0 0 30px rgba(99,102,241,0.15)' : 'none',
              }}
              onMouseEnter={() => setActiveFeature(i)}
            >
              <div style={styles.featureIcon}>{f.icon}</div>
              <h3 style={styles.featureTitle}>{f.title}</h3>
              <p style={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DEMO CTA */}
      <section style={styles.demoSection}>
        <div style={styles.demoBg} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 800, marginBottom: 16 }}>
            Hemen Deneyin, <span style={{ color: '#6366f1' }}>Ücretsiz</span>
          </h2>
          <p style={{ color: '#94a3b8', fontSize: 18, marginBottom: 32, maxWidth: 500, margin: '0 auto 32px' }}>
            Kayıt olmadan, kredi kartı gerekmeden demo modunu açın. Tüm özellikleri test edin.
          </p>
          <button onClick={handleDemo} style={{ ...styles.ctaPrimary, fontSize: 18, padding: '16px 40px' }}>
            🎮 Demo'yu Aç
            <span style={styles.ctaArrow}>→</span>
          </button>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" style={styles.section}>
        <div style={styles.sectionBadge}>Fiyatlandırma</div>
        <h2 style={styles.sectionTitle}>Basit ve Şeffaf Fiyatlar</h2>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', marginTop: 48 }}>
          {/* Demo */}
          <div style={styles.pricingCard}>
            <div style={styles.pricingBadge}>Demo</div>
            <div style={styles.pricingPrice}><span>Ücretsiz</span></div>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24 }}>Tüm özellikleri deneyin</p>
            <ul style={styles.pricingList}>
              {['Tüm modüller aktif', 'Demo verilerle çalışır', 'Kayıt gerektirmez', 'Veri kaydedilmez'].map(item => (
                <li key={item} style={styles.pricingItem}><span style={{ color: '#6366f1' }}>✓</span> {item}</li>
              ))}
            </ul>
            <button onClick={handleDemo} style={{ ...styles.ctaSecondary, width: '100%', justifyContent: 'center', marginTop: 24 }}>
              🎮 Demo Dene
            </button>
          </div>

          {/* Pro */}
          <div style={{ ...styles.pricingCard, border: '1px solid #6366f1', boxShadow: '0 0 40px rgba(99,102,241,0.15)' }}>
            <div style={{ ...styles.pricingBadge, background: '#6366f1', color: 'white' }}>Pro</div>
            <div style={styles.pricingPrice}><span>₺499</span><small style={{ fontSize: 16, color: '#64748b' }}>/ay</small></div>
            <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 24 }}>Tam lisanslı kullanım</p>
            <ul style={styles.pricingList}>
              {['Sınırsız kullanım', 'Veri kalıcı kaydedilir', 'Çevrimdışı çalışır', 'Email lisanslama', 'Güncellemeler dahil', 'Teknik destek'].map(item => (
                <li key={item} style={styles.pricingItem}><span style={{ color: '#10b981' }}>✓</span> {item}</li>
              ))}
            </ul>
            <a href="mailto:destek@restopos.app" style={{ ...styles.ctaPrimary, width: '100%', justifyContent: 'center', marginTop: 24, textDecoration: 'none', display: 'flex' }}>
              📩 Lisans Al
            </a>
          </div>
        </div>
      </section>

      {/* DOWNLOAD */}
      <section id="download" style={styles.downloadSection}>
        <div style={styles.downloadCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div style={styles.downloadIcon}>🖥️</div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Windows Kurulum Dosyası</h3>
              <p style={{ color: '#94a3b8', marginBottom: 0 }}>
                RestoPOS_Setup_v1.0.exe • Windows 10/11 x64 • ~85 MB
              </p>
              <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>
                Kurulum sihirbazı ile dakikalar içinde çalışmaya başlayın.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button onClick={handleDemo} style={styles.ctaSecondary}>🎮 Demo Dene</button>
              <a href={DOWNLOAD_URL} style={{ ...styles.ctaPrimary, textDecoration: 'none' }}>
                ⬇ Setup İndir
              </a>
            </div>
          </div>

          <div style={styles.downloadSteps}>
            {[
              { num: '1', title: 'İndir', desc: 'Setup dosyasını indirin' },
              { num: '2', title: 'Kur', desc: 'Sihirbazı takip edin' },
              { num: '3', title: 'Lisansla', desc: 'Email ile aktivasyon yapın' },
              { num: '4', title: 'Kullan', desc: 'Hemen çalışmaya başlayın' },
            ].map(step => (
              <div key={step.num} style={styles.downloadStep}>
                <div style={styles.downloadStepNum}>{step.num}</div>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>{step.title}</div>
                <div style={{ fontSize: 13, color: '#64748b' }}>{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={styles.footer}>
        <div style={styles.footerInner}>
          <div style={styles.navLogo}>
            <div style={styles.logoIcon}>🍽️</div>
            <span style={styles.logoText}>Resto<span style={{ color: '#6366f1' }}>POS</span></span>
          </div>
          <p style={{ color: '#475569', fontSize: 14, marginTop: 12 }}>
            © 2026 RestoPOS. Tüm hakları saklıdır.
          </p>
          <div style={{ display: 'flex', gap: 20, marginTop: 16 }}>
            <button onClick={handleDemo} style={{ ...styles.navLink, background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}>Demo</button>
            <a href={DOWNLOAD_URL} style={styles.navLink}>İndir</a>
            <a href="mailto:destek@restopos.app" style={styles.navLink}>İletişim</a>
          </div>
        </div>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        html { scroll-behavior: smooth; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes orb1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(30px,20px) scale(1.1)} }
        @keyframes orb2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-20px,30px) scale(0.9)} }
        @keyframes slideIn { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        .float-badge { animation: float 3s ease-in-out infinite; }
        a { text-decoration: none; }
      `}</style>
    </div>
  );
}

const styles = {
  page: {
    background: '#05050f',
    color: '#f1f5f9',
    fontFamily: "'Inter', sans-serif",
    minHeight: '100vh',
    overflowX: 'hidden',
  },

  // NAV
  nav: {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
    transition: 'all 0.3s ease',
    borderBottom: '1px solid rgba(255,255,255,0.04)',
  },
  navInner: {
    maxWidth: 1200, margin: '0 auto', padding: '0 24px',
    height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  navLogo: { display: 'flex', alignItems: 'center', gap: 10 },
  logoIcon: {
    width: 36, height: 36, borderRadius: 8,
    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
  },
  logoText: { fontSize: 20, fontWeight: 800, letterSpacing: -0.5 },
  navLinks: { display: 'flex', gap: 32 },
  navLink: { color: '#94a3b8', fontSize: 14, fontWeight: 500, transition: 'color 0.2s', textDecoration: 'none' },
  navDemoBtn: {
    padding: '8px 20px', borderRadius: 8,
    border: '1px solid rgba(99,102,241,0.4)', background: 'rgba(99,102,241,0.1)',
    color: '#818cf8', fontSize: 14, fontWeight: 600, cursor: 'pointer',
  },
  navDownloadBtn: {
    padding: '8px 20px', borderRadius: 8,
    background: '#6366f1', color: 'white',
    fontSize: 14, fontWeight: 600, textDecoration: 'none',
    display: 'inline-flex', alignItems: 'center', gap: 6,
  },

  // HERO
  hero: {
    minHeight: '100vh', paddingTop: 64,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    position: 'relative', overflow: 'hidden',
    gap: 60, flexWrap: 'wrap',
    padding: '100px 24px 80px',
    maxWidth: 1200, margin: '0 auto',
  },
  heroBg: { position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none' },
  heroBgOrb1: {
    position: 'absolute', top: '-20%', left: '-10%',
    width: 600, height: 600, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
    animation: 'orb1 8s ease-in-out infinite',
  },
  heroBgOrb2: {
    position: 'absolute', bottom: '-20%', right: '-10%',
    width: 500, height: 500, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)',
    animation: 'orb2 10s ease-in-out infinite',
  },
  heroBgGrid: {
    position: 'absolute', inset: 0,
    backgroundImage: `
      linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)
    `,
    backgroundSize: '50px 50px',
  },
  heroContent: { flex: '1 1 440px', maxWidth: 600, zIndex: 1 },
  heroBadge: {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: 20, padding: '6px 16px', fontSize: 13, fontWeight: 600,
    color: '#a5b4fc', marginBottom: 24,
  },
  heroTitle: {
    fontSize: 'clamp(36px,5vw,64px)', fontWeight: 900,
    lineHeight: 1.1, marginBottom: 20, letterSpacing: -2,
  },
  heroTitleAccent: {
    background: 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  heroDesc: {
    fontSize: 18, color: '#94a3b8', lineHeight: 1.7, marginBottom: 36,
  },
  heroCtas: { display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 48 },
  ctaPrimary: {
    display: 'inline-flex', alignItems: 'center', gap: 10,
    padding: '14px 28px', borderRadius: 12,
    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
    color: 'white', fontSize: 16, fontWeight: 700, cursor: 'pointer',
    border: 'none', boxShadow: '0 0 40px rgba(99,102,241,0.3)',
    transition: 'all 0.3s ease',
  },
  ctaArrow: { fontSize: 18, transition: 'transform 0.2s' },
  ctaSecondary: {
    display: 'inline-flex', alignItems: 'center', gap: 10, flexDirection: 'column',
    padding: '14px 28px', borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)',
    color: '#f1f5f9', fontSize: 14, fontWeight: 600, cursor: 'pointer',
    textDecoration: 'none',
  },
  heroStats: {
    display: 'flex', gap: 32, flexWrap: 'wrap',
    padding: '24px 0', borderTop: '1px solid rgba(255,255,255,0.06)',
  },
  heroStat: { display: 'flex', flexDirection: 'column', gap: 4 },
  heroStatVal: { fontSize: 28, fontWeight: 800, color: '#6366f1' },
  heroStatLabel: { fontSize: 13, color: '#64748b' },

  // APP MOCKUP
  heroPreview: { flex: '1 1 380px', maxWidth: 460, position: 'relative', zIndex: 1 },
  appMockup: {
    background: '#0a0e1a',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: 16, overflow: 'hidden',
    boxShadow: '0 40px 100px rgba(0,0,0,0.6), 0 0 60px rgba(99,102,241,0.1)',
  },
  mockupTopBar: {
    background: '#111827', padding: '10px 16px',
    display: 'flex', alignItems: 'center', gap: 12,
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  mockupUrl: {
    flex: 1, background: '#1a2235', borderRadius: 6, padding: '4px 12px',
    fontSize: 11, color: '#64748b', textAlign: 'center',
  },
  mockupContent: { display: 'flex', height: 280 },
  mockupSidebar: {
    width: 48, background: '#111827', borderRight: '1px solid rgba(255,255,255,0.05)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '8px 0', gap: 4,
  },
  mockupNavItem: {
    width: 32, height: 32, borderRadius: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  mockupMain: { flex: 1, overflow: 'hidden' },
  mockupHeader: {
    padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    background: '#111827',
  },
  mockupCard: {
    background: '#1a2235', borderRadius: 6, padding: '8px 10px',
    border: '1px solid rgba(255,255,255,0.05)',
  },
  floatingBadge: {
    position: 'absolute', background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12,
    padding: '8px 16px', fontSize: 13, fontWeight: 600, color: '#a5b4fc',
    display: 'flex', alignItems: 'center', gap: 8,
    animation: 'float 3s ease-in-out infinite',
    backdropFilter: 'blur(10px)',
  },

  // FEATURES
  section: {
    maxWidth: 1200, margin: '0 auto', padding: '80px 24px',
    textAlign: 'center',
  },
  sectionBadge: {
    display: 'inline-block', background: 'rgba(99,102,241,0.1)',
    border: '1px solid rgba(99,102,241,0.2)', borderRadius: 20,
    padding: '4px 16px', fontSize: 12, fontWeight: 600, color: '#818cf8',
    marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1,
  },
  sectionTitle: {
    fontSize: 'clamp(28px,4vw,48px)', fontWeight: 800, marginBottom: 16, letterSpacing: -1,
  },
  sectionDesc: { color: '#64748b', fontSize: 18, maxWidth: 600, margin: '0 auto 48px' },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: 20, textAlign: 'left',
  },
  featureCard: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 16, padding: '24px',
    transition: 'all 0.3s ease', cursor: 'pointer',
  },
  featureIcon: { fontSize: 36, marginBottom: 16 },
  featureTitle: { fontSize: 18, fontWeight: 700, marginBottom: 8 },
  featureDesc: { color: '#64748b', fontSize: 14, lineHeight: 1.6 },

  // DEMO CTA
  demoSection: {
    padding: '80px 24px', textAlign: 'center', position: 'relative',
    overflow: 'hidden',
    borderTop: '1px solid rgba(255,255,255,0.05)',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  demoBg: {
    position: 'absolute', inset: 0, zIndex: 0,
    background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.08) 0%, transparent 70%)',
  },

  // PRICING
  pricingCard: {
    background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 20, padding: '32px', width: 300, textAlign: 'left',
    transition: 'all 0.3s ease',
  },
  pricingBadge: {
    display: 'inline-block', background: 'rgba(255,255,255,0.06)',
    borderRadius: 8, padding: '4px 12px', fontSize: 13, fontWeight: 600,
    color: '#94a3b8', marginBottom: 20,
  },
  pricingPrice: { fontSize: 40, fontWeight: 800, marginBottom: 8, color: '#f1f5f9' },
  pricingList: { listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 },
  pricingItem: { fontSize: 14, color: '#94a3b8', display: 'flex', gap: 10, alignItems: 'center' },

  // DOWNLOAD
  downloadSection: {
    padding: '60px 24px',
    maxWidth: 1200, margin: '0 auto',
  },
  downloadCard: {
    background: 'rgba(99,102,241,0.05)',
    border: '1px solid rgba(99,102,241,0.15)',
    borderRadius: 24, padding: '40px',
  },
  downloadIcon: {
    width: 72, height: 72, borderRadius: 16,
    background: 'rgba(99,102,241,0.15)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', fontSize: 36,
  },
  downloadSteps: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: 24, marginTop: 40, paddingTop: 32,
    borderTop: '1px solid rgba(255,255,255,0.06)',
  },
  downloadStep: { display: 'flex', flexDirection: 'column', gap: 4 },
  downloadStepNum: {
    width: 36, height: 36, borderRadius: '50%',
    background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 800, color: '#818cf8', marginBottom: 8, fontSize: 14,
  },

  // FOOTER
  footer: {
    borderTop: '1px solid rgba(255,255,255,0.05)',
    padding: '40px 24px',
  },
  footerInner: {
    maxWidth: 1200, margin: '0 auto',
    display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
  },
};
