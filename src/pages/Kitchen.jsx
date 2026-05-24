import { useState, useEffect } from 'react';
import { useStore } from '../store/StoreContext';
import { Clock, ChefHat, CheckCircle, Trash2, Volume2, VolumeX, AlertTriangle, Printer } from 'lucide-react';

export default function Kitchen() {
  const { state, dispatch } = useStore();
  const [soundOn, setSoundOn] = useState(true);
  const [lastCount, setLastCount] = useState(state.kitchenOrders.length);

  const newCount = state.kitchenOrders.filter(o => o.status === 'new').length;
  const prepCount = state.kitchenOrders.filter(o => o.status === 'preparing').length;
  const readyCount = state.kitchenOrders.filter(o => o.status === 'ready').length;

  // Sound notification for new orders
  useEffect(() => {
    if (state.kitchenOrders.length > lastCount && soundOn) {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 800; gain.gain.value = 0.3;
        osc.start(); osc.stop(ctx.currentTime + 0.3);
      } catch(e) {}
    }
    setLastCount(state.kitchenOrders.length);
  }, [state.kitchenOrders.length]);

  const getElapsed = (time) => {
    const diff = Math.floor((Date.now() - new Date(time).getTime()) / 60000);
    return diff < 1 ? 'Az önce' : `${diff} dk`;
  };

  const getElapsedMin = (time) => Math.floor((Date.now() - new Date(time).getTime()) / 60000);

  const statusOrder = { new: 0, preparing: 1, ready: 2 };
  const sorted = [...state.kitchenOrders].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(timer);
  }, []);

  const printTicket = (order) => {
    const printWindow = window.open('', '', 'width=300,height=600');
    let html = `
      <html><head><title>Kitchen Ticket</title>
      <style>
        body { font-family: monospace; width: 100%; margin: 0; padding: 10px; font-size: 14px; color: #000; background: #fff; }
        .center { text-align: center; }
        h2 { margin: 5px 0; font-size: 18px; border-bottom: 1px dashed #000; padding-bottom: 5px; }
        .row { display: flex; justify-content: space-between; margin: 5px 0; }
        .bold { font-weight: bold; }
        .items { margin-top: 10px; border-top: 1px dashed #000; padding-top: 10px; }
        .item { margin-bottom: 8px; }
        .extras { font-size: 12px; margin-left: 10px; }
        .note { font-size: 12px; margin-left: 10px; font-style: italic; font-weight: bold; }
      </style></head><body>
      <div class="center">
        <h2>${order.tableName}</h2>
        <div>Mutfak Fişi</div>
      </div>
      <div class="row"><span>Saat:</span><span>${new Date(order.time).toLocaleTimeString('tr-TR')}</span></div>
      <div class="row"><span>Garson:</span><span>${order.staff || '-'}</span></div>
      <div class="items">
    `;
    order.items.forEach(item => {
      html += `<div class="item"><span class="bold">${item.qty}x</span> ${item.name}</div>`;
      if (item.extras?.length) {
        html += `<div class="extras">+ ${item.extras.map(e => e.name).join(', ')}</div>`;
      }
      if (item.note) {
        html += `<div class="note">** Not: ${item.note} **</div>`;
      }
    });
    html += `</div></body></html>`;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div className="stats-grid" style={{ flex: 1, marginBottom: 0 }}>
          <div className="stat-card">
            <div className="stat-info"><h3>{newCount}</h3><p>Yeni</p></div>
            <div className="stat-icon red"><AlertTriangle size={24} /></div>
          </div>
          <div className="stat-card">
            <div className="stat-info"><h3>{prepCount}</h3><p>Hazırlanıyor</p></div>
            <div className="stat-icon orange"><ChefHat size={24} /></div>
          </div>
          <div className="stat-card">
            <div className="stat-info"><h3>{readyCount}</h3><p>Hazır</p></div>
            <div className="stat-icon green"><CheckCircle size={24} /></div>
          </div>
        </div>
        <button className="btn btn-ghost" style={{ marginLeft: 16 }} onClick={() => setSoundOn(!soundOn)}>
          {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          <span>{soundOn ? 'Ses Açık' : 'Ses Kapalı'}</span>
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <ChefHat size={48} />
            <h3>Mutfakta bekleyen sipariş yok</h3>
            <p>Garsonlar sipariş gönderdiğinde burada görünecek</p>
          </div>
        </div>
      ) : (
        <div className="kitchen-grid">
          {sorted.map(order => {
            const elapsed = getElapsedMin(order.time);
            const urgent = order.status !== 'ready' && elapsed > 15;
            return (
              <div className="kitchen-order" key={order.id} style={urgent ? { borderColor: 'var(--danger)', boxShadow: '0 0 20px rgba(239,68,68,0.2)' } : {}}>
                <div className={`kitchen-order-header ${order.status}`}>
                  <div>
                    <span style={{ fontWeight: 700 }}>{order.tableName}</span>
                    <span style={{ fontSize: 12, opacity: 0.8, marginLeft: 8 }}>#{String(order.id).slice(-4)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {urgent && <AlertTriangle size={14} />}
                    <span style={{ fontSize: 12 }}><Clock size={12} style={{ verticalAlign: -2 }} /> {getElapsed(order.time)}</span>
                  </div>
                </div>
                {order.staff && <div style={{ padding: '4px 16px', fontSize: 11, color: 'var(--text-muted)' }}>Garson: {order.staff}</div>}
                <div className="kitchen-order-items">
                  {order.items.map((item, i) => (
                    <div key={i} style={{ borderBottom: '1px solid var(--border)', padding: '8px 0' }}>
                      <div className="kitchen-order-item" style={{ borderBottom: 'none', padding: 0 }}>
                        <span style={{ fontWeight: 600 }}>{item.emoji} {item.name}</span>
                        <span style={{ fontWeight: 700, fontSize: 16 }}>x{item.qty}</span>
                      </div>
                      {item.extras?.length > 0 && (
                        <div style={{ marginTop: 4 }}>
                          {item.extras.map((ext, j) => (
                            <span key={j} style={{ fontSize: 11, color: 'var(--warning)', background: 'var(--warning-bg)', padding: '2px 6px', borderRadius: 4, marginRight: 4 }}>
                              +{ext.name}
                            </span>
                          ))}
                        </div>
                      )}
                      {item.note && (
                        <div style={{ fontSize: 12, color: 'var(--info)', marginTop: 4, fontStyle: 'italic' }}>📝 {item.note}</div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="kitchen-order-footer">
                  {order.status === 'new' && (
                    <button className="btn btn-warning btn-sm" style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => dispatch({ type: 'UPDATE_KITCHEN_STATUS', payload: { orderId: order.id, status: 'preparing' } })}>
                      <ChefHat size={16} /> Hazırlanıyor
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button className="btn btn-success btn-sm" style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => dispatch({ type: 'UPDATE_KITCHEN_STATUS', payload: { orderId: order.id, status: 'ready' } })}>
                      <CheckCircle size={16} /> Hazır
                    </button>
                  )}
                  {order.status === 'ready' && (
                    <button className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => dispatch({ type: 'REMOVE_KITCHEN_ORDER', payload: order.id })}>
                      <Trash2 size={16} /> Teslim Edildi
                    </button>
                  )}
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={() => printTicket(order)} title="Fiş Yazdır">
                    <Printer size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
