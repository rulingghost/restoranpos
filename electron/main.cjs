const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');

// ── SQLite (sql.js) - Pure JS, derleme gerektirmez ──────────
const initSqlJs = require('sql.js');

let db = null;
const DB_PATH = path.join(app.getPath('userData'), 'restopos.db');

async function initDatabase() {
  try {
    const SQL = await initSqlJs();

    // Mevcut veritabanı varsa yükle
    if (fs.existsSync(DB_PATH)) {
      const fileBuffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(fileBuffer);
      console.log('[DB] Mevcut veritabanı yüklendi:', DB_PATH);
    } else {
      db = new SQL.Database();
      console.log('[DB] Yeni veritabanı oluşturuldu:', DB_PATH);
    }

    // Tabloları oluştur
    db.run(`
      CREATE TABLE IF NOT EXISTS app_state (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    saveDatabase();
    console.log('[DB] Tablolar hazır.');
  } catch (err) {
    console.error('[DB] Veritabanı başlatma hatası:', err);
  }
}

function saveDatabase() {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    console.error('[DB] Kaydetme hatası:', err);
  }
}

// Otomatik kayıt - her 30 saniyede bir
setInterval(saveDatabase, 30000);

// ── IPC Köprüsü: Renderer → Main ─────────────────────────
ipcMain.handle('db-get', (event, key) => {
  if (!db) return null;
  try {
    const stmt = db.prepare('SELECT value FROM app_state WHERE key = ?');
    const result = stmt.getAsObject([key]);
    stmt.free();
    return result.value ? JSON.parse(result.value) : null;
  } catch (err) {
    console.error('[DB] Okuma hatası:', err);
    return null;
  }
});

ipcMain.handle('db-set', (event, key, value) => {
  if (!db) return false;
  try {
    db.run(
      'INSERT OR REPLACE INTO app_state (key, value, updated_at) VALUES (?, ?, datetime("now"))',
      [key, JSON.stringify(value)]
    );
    saveDatabase();
    return true;
  } catch (err) {
    console.error('[DB] Yazma hatası:', err);
    return false;
  }
});

// ── Lisans Kontrolü ──────────────────────────────────────
const LICENSE_URL = 'https://restoran-pos-hazel.vercel.app/licenses.json';

ipcMain.handle('check-license', (event, gmail) => {
  return new Promise((resolve) => {
    const req = https.get(LICENSE_URL, { timeout: 8000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const licenses = JSON.parse(data);
          const now = new Date();
          const found = licenses.find(l =>
            l.email.toLowerCase() === gmail.toLowerCase() &&
            l.active === true &&
            new Date(l.expireDate) > now
          );
          if (found) {
            resolve({ valid: true, expireDate: found.expireDate });
          } else {
            resolve({ valid: false, reason: 'Bu Gmail için aktif lisans bulunamadı.' });
          }
        } catch (e) {
          // JSON parse hatası - offline modda geçici izin ver
          console.error('[LICENSE] JSON parse hatası, offline mod aktif');
          resolve({ valid: true, offline: true });
        }
      });
    });

    req.on('error', () => {
      // İnternet yok - önceden doğrulanmışsa izin ver
      console.log('[LICENSE] İnternet yok, offline mod aktif');
      resolve({ valid: true, offline: true });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ valid: true, offline: true });
    });
  });
});

// ── WebSocket Yerel Senkron Sunucusu ─────────────────────
let wss = null;

function startSyncServer() {
  try {
    const WebSocket = require('ws');
    wss = new WebSocket.Server({ port: 8080 });
    console.log('[SYNC] Yerel senkron sunucusu başladı: Port 8080');

    wss.on('connection', (ws) => {
      console.log('[SYNC] Yeni cihaz bağlandı');
      ws.on('message', (message) => {
        // Tüm bağlı cihazlara yayınla
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(message.toString());
          }
        });
      });
      ws.on('error', (err) => {
        console.error('[SYNC] WebSocket istemci hatası:', err.message);
      });
    });

    wss.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log('[SYNC] Port 8080 meşgul, senkron sunucusu atlandı.');
      } else {
        console.error('[SYNC] Sunucu hatası:', err.message);
      }
    });
  } catch (err) {
    console.error('[SYNC] WebSocket başlatma hatası:', err.message);
  }
}

// ── Pencere Oluşturma ─────────────────────────────────────
let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 768,
    minWidth: 1024,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false,
    },
    autoHideMenuBar: true,
    show: false,
    backgroundColor: '#0f172a',
    title: 'RestoPOS - Restoran Yazarkasa Sistemi',
  });

  // Hazır olunca göster (beyaz/siyah ekran önlenir)
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.maximize();
  });

  // F12 ile DevTools aç/kapat
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F12') {
      if (mainWindow.webContents.isDevToolsOpened()) {
        mainWindow.webContents.closeDevTools();
      } else {
        mainWindow.webContents.openDevTools();
      }
    }
  });

  // Renderer çöktüğünde otomatik yenile
  mainWindow.webContents.on('render-process-gone', (event, details) => {
    console.error('[WINDOW] Renderer çöktü:', details.reason);
    setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.reload();
    }, 1000);
  });

  mainWindow.webContents.on('unresponsive', () => {
    console.error('[WINDOW] Uygulama yanıt vermiyor...');
    const choice = dialog.showMessageBoxSync(mainWindow, {
      type: 'warning',
      buttons: ['Yeniden Başlat', 'Bekle'],
      title: 'Uygulama Yanıt Vermiyor',
      message: 'Uygulama yanıt vermiyor. Ne yapmak istersiniz?'
    });
    if (choice === 0) mainWindow.reload();
  });

  const indexPath = path.join(__dirname, '../dist/index.html');
  if (fs.existsSync(indexPath)) {
    mainWindow.loadFile(indexPath);
  } else {
    mainWindow.loadURL('http://localhost:5173');
  }
}

// ── Uygulama Başlatma ─────────────────────────────────────
app.whenReady().then(async () => {
  console.log('[APP] RestoPOS başlatılıyor...');
  console.log('[APP] Veri klasörü:', app.getPath('userData'));

  await initDatabase();
  startSyncServer();
  createWindow();
});

app.on('window-all-closed', () => {
  console.log('[APP] Kapatılıyor, veritabanı kaydediliyor...');
  saveDatabase();
  if (wss) wss.close();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// Beklenmedik hatalarda çöküşü önle
process.on('uncaughtException', (err) => {
  console.error('[APP] Beklenmedik hata:', err.message);
  saveDatabase();
});
