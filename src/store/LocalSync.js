// LocalSync.js - Tablet ↔ Ana Kasa yerel ağ senkronizasyonu
// Güvenli sürüm: sonsuz döngü yok, hata korumalı
import { useEffect, useCallback } from 'react';

let socket = null;
let reconnectTimer = null;

export function useLocalSync(role, dispatch) {
  // Sadece 'client' modunda ve serverIp varsa bağlan
  useEffect(() => {
    const serverIp = localStorage.getItem('restopos_server_ip') || '';
    
    if (role !== 'client' || !serverIp) return;

    function connect() {
      try {
        if (socket && socket.readyState === WebSocket.OPEN) return;

        socket = new WebSocket(`ws://${serverIp}:8080`);

        socket.onopen = () => {
          console.log('[SYNC] Ana Kasaya bağlandı:', serverIp);
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data?.type === 'SYNC_STATE' && data.state) {
              dispatch({ type: 'SYNC_STATE', payload: data.state });
            }
          } catch (e) {
            // JSON parse hatası, sessizce geç
          }
        };

        socket.onclose = () => {
          console.log('[SYNC] Bağlantı kesildi, 5 saniyede yeniden deneniyor...');
          reconnectTimer = setTimeout(connect, 5000);
        };

        socket.onerror = (err) => {
          // Hata logla, çökme
          console.warn('[SYNC] WebSocket hatası, sunucu kapalı olabilir.');
        };
      } catch (err) {
        console.warn('[SYNC] Bağlantı başlatılamadı:', err.message);
      }
    }

    connect();

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (socket) {
        socket.onclose = null; // Yeniden bağlanmayı durdur
        socket.close();
        socket = null;
      }
    };
  }, [role, dispatch]); // state bağımlılığı YOK → sonsuz döngü yok

  // sendUpdate: useCallback ile stabilize edildi, her render yeni referans oluşturmaz
  const sendUpdate = useCallback((newState) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(JSON.stringify({ type: 'SYNC_STATE', state: newState }));
      } catch (e) {
        console.warn('[SYNC] Gönderme hatası:', e.message);
      }
    }
  }, []); // Boş bağımlılık → referans hiç değişmez

  return { sendUpdate };
}
