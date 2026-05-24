import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Save, RotateCcw, Printer, FileText, Download } from 'lucide-react';

export default function Settings() {
  const { state, dispatch } = useStore();
  const [form, setForm] = useState({ ...state.settings });
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState('general');

  const handleSave = () => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    if (window.confirm('⚠️ Tüm veriler sıfırlanacak (siparişler, masalar, menü, ayarlar). Bu işlem geri alınamaz. Emin misiniz?')) {
      localStorage.removeItem('restopos_state_v2');
      localStorage.removeItem('restopos_inventory');
      window.location.reload();
    }
  };

  const handleBackup = () => {
    const data = {
      state: JSON.parse(localStorage.getItem('restopos_state_v2') || '{}'),
      inventory: JSON.parse(localStorage.getItem('restopos_inventory') || '[]'),
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `restopos_yedek_${new Date().toLocaleDateString('tr-TR').replace(/\./g, '-')}.json`;
    a.click();
  };

  const handleRestore = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.state) localStorage.setItem('restopos_state_v2', JSON.stringify(data.state));
        if (data.inventory) localStorage.setItem('restopos_inventory', JSON.stringify(data.inventory));
        window.location.reload();
      } catch {
        alert('Geçersiz yedek dosyası');
      }
    };
    reader.readAsText(file);
  };

  const handleEndOfDay = () => {
    const today = new Date().toDateString();
    const orders = state.completedOrders.filter(o => new Date(o.time).toDateString() === today);
    const total = orders.reduce((s, o) => s + o.total, 0);
    const cash = orders.filter(o => o.paymentMethod === 'cash').reduce((s, o) => s + o.total, 0);
    const card = orders.filter(o => o.paymentMethod === 'card').reduce((s, o) => s + o.total, 0);
    const report = `
═══════════════════════════════════════
        GÜN SONU RAPORU
        ${state.settings.restaurantName}
        ${new Date().toLocaleDateString('tr-TR')}
═══════════════════════════════════════

Toplam Sipariş: ${orders.length}
Toplam Satış:   ${state.settings.currency}${total.toFixed(2)}
Nakit:          ${state.settings.currency}${cash.toFixed(2)}
Kart:           ${state.settings.currency}${card.toFixed(2)}

═══════════════════════════════════════
    `;
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gun_sonu_${new Date().toLocaleDateString('tr-TR').replace(/\./g, '-')}.txt`;
    a.click();
  };

  return (
    <div style={{ maxWidth: 700 }}>
      <div className="tabs" style={{ marginBottom: 24 }}>
        <button className={`tab ${tab === 'general' ? 'active' : ''}`} onClick={() => setTab('general')}>Genel</button>
        <button className={`tab ${tab === 'receipt' ? 'active' : ''}`} onClick={() => setTab('receipt')}>Fiş & Yazıcı</button>
        <button className={`tab ${tab === 'network' ? 'active' : ''}`} onClick={() => setTab('network')}>Ağ & Senkron</button>
        <button className={`tab ${tab === 'backup' ? 'active' : ''}`} onClick={() => setTab('backup')}>Yedek & Rapor</button>
        <button className={`tab ${tab === 'danger' ? 'active' : ''}`} onClick={() => setTab('danger')}>Tehlikeli Bölge</button>
      </div>

      {tab === 'general' && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">🏪 Restoran Bilgileri</div></div>
            <div className="form-group"><label className="form-label">Restoran Adı</label><input className="input" value={form.restaurantName} onChange={e => setForm({ ...form, restaurantName: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Adres</label><input className="input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Telefon</label><input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">💰 Vergi & Para Birimi</div></div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">KDV Oranı (%)</label><input className="input" type="number" value={form.taxRate} onChange={e => setForm({ ...form, taxRate: Number(e.target.value) })} /></div>
              <div className="form-group"><label className="form-label">Para Birimi</label>
                <select className="select" value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}>
                  <option value="₺">₺ Türk Lirası</option><option value="$">$ Dolar</option><option value="€">€ Euro</option><option value="£">£ Sterlin</option>
                </select>
              </div>
            </div>
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleSave}><Save size={18} /> {saved ? '✅ Kaydedildi!' : 'Kaydet'}</button>
        </>
      )}

      {tab === 'receipt' && (
        <div className="card">
          <div className="card-header"><div className="card-title">🧾 Fiş Ayarları</div></div>
          <div className="form-group"><label className="form-label">Fiş Alt Yazısı</label><textarea className="textarea input" value={form.receiptFooter} onChange={e => setForm({ ...form, receiptFooter: e.target.value })} rows={3} /></div>
          <button className="btn btn-primary" onClick={handleSave} style={{ marginTop: 12 }}><Save size={16} /> Kaydet</button>
        </div>
      )}

      {tab === 'network' && (
        <div className="card">
          <div className="card-header"><div className="card-title">🌐 Ağ ve Senkronizasyon Ayarları</div></div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>Bu cihazın ağdaki görevini seçin.</p>
          
          <div className="form-group">
            <label className="form-label">Çalışma Modu</label>
            <select className="select" value={form.networkMode || 'server'} onChange={e => setForm({ ...form, networkMode: e.target.value })}>
              <option value="server">🖥️ Ana Kasa (Server) - Veriler buraya kaydedilir</option>
              <option value="client">📱 Tablet (Client) - Ana Kasa'ya bağlanır</option>
            </select>
          </div>

          {form.networkMode === 'client' && (
            <div className="form-group">
              <label className="form-label">Ana Kasa (Server) IP Adresi</label>
              <input 
                className="input" 
                placeholder="Örn: 192.168.1.50" 
                value={form.serverIp || ''} 
                onChange={e => setForm({ ...form, serverIp: e.target.value })} 
              />
              <p style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 4 }}>Ana bilgisayarın yerel ağdaki IP adresini girin.</p>
            </div>
          )}

          <button className="btn btn-primary" onClick={handleSave} style={{ marginTop: 12 }}><Save size={16} /> Ayarları Uygula</button>
        </div>
      )}

      {tab === 'backup' && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><div className="card-title">💾 Yedekleme</div></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>Tüm verilerinizi JSON formatında yedekleyin veya geri yükleyin.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" onClick={handleBackup}><Download size={16} /> Yedeği İndir</button>
              <label className="btn btn-ghost" style={{ cursor: 'pointer' }}>
                <FileText size={16} /> Yedeği Yükle
                <input type="file" accept=".json" onChange={handleRestore} style={{ display: 'none' }} />
              </label>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">📊 Gün Sonu Raporu</div></div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>Bugünün satış özetini indirin.</p>
            <button className="btn btn-success" onClick={handleEndOfDay}><FileText size={16} /> Gün Sonu Raporu İndir</button>
          </div>
        </>
      )}

      {tab === 'danger' && (
        <div className="card" style={{ borderColor: 'var(--danger)' }}>
          <div className="card-header"><div className="card-title" style={{ color: 'var(--danger)' }}>⚠️ Tehlikeli Bölge</div></div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>Bu işlem geri alınamaz. Tüm veriler silinecektir.</p>
          <button className="btn btn-danger btn-lg" onClick={handleReset}><RotateCcw size={18} /> Fabrika Ayarlarına Sıfırla</button>
        </div>
      )}
    </div>
  );
}
