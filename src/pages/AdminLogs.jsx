import { useState } from 'react';
import { useStore } from '../store/StoreContext';
import { Shield, Clock, Search } from 'lucide-react';

export default function AdminLogs() {
  const { state } = useStore();
  const [search, setSearch] = useState('');

  const filteredLogs = (state.logs || []).filter(log => 
    !search || 
    log.action.toLowerCase().includes(search.toLowerCase()) || 
    log.user.toLowerCase().includes(search.toLowerCase()) ||
    (log.detail && log.detail.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Shield size={24} style={{ color: 'var(--danger)' }} />
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Sistem Logları</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Tüm personel işlemleri ve kritik eylemler</p>
          </div>
        </div>
        <div className="search-box">
          <Search />
          <input className="input" placeholder="İşlem veya kullanıcı ara..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 250 }} />
        </div>
      </div>

      <div className="card">
        {filteredLogs.length === 0 ? (
          <div className="empty-state"><Clock size={48} /><h3>Kayıt bulunamadı</h3></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Tarih / Saat</th>
                  <th>Kullanıcı</th>
                  <th>İşlem</th>
                  <th>Detay</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map(log => (
                  <tr key={log.id}>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {new Date(log.time).toLocaleDateString('tr-TR')} <br/>
                      <span style={{ fontSize: 12 }}>{new Date(log.time).toLocaleTimeString('tr-TR')}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{log.user}</td>
                    <td>
                      <span className={`badge-status ${log.action.includes('İptal') || log.action.includes('Sil') || log.action.includes('İade') ? 'badge-danger' : log.action.includes('Ödeme') ? 'badge-success' : 'badge-info'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{log.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
