import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const StoreContext = createContext();

const defaultExtras = [
  { id: 1, name: 'Karamel Şurup', price: 15, categoryIds: [6, 7] },
  { id: 2, name: 'Vanilya Şurup', price: 15, categoryIds: [6, 7] },
  { id: 3, name: 'Krem Şanti', price: 10, categoryIds: [6, 7] },
  { id: 4, name: 'Ekstra Shot', price: 20, categoryIds: [6] },
  { id: 5, name: 'Süt', price: 5, categoryIds: [6] },
  { id: 6, name: 'Bal', price: 10, categoryIds: [6, 8] },
  { id: 7, name: 'Ekstra Peynir', price: 20, categoryIds: [3, 4] },
  { id: 8, name: 'Mantar', price: 15, categoryIds: [3, 4, 5] },
  { id: 9, name: 'Jalapeno', price: 10, categoryIds: [3, 4] },
  { id: 10, name: 'Bacon', price: 25, categoryIds: [4, 8] },
  { id: 11, name: 'Avokado', price: 30, categoryIds: [2, 4, 8] },
  { id: 12, name: 'Ekstra Sos', price: 10, categoryIds: [1, 3, 4, 5] },
  { id: 13, name: 'Acı Sos', price: 5, categoryIds: [1, 3, 4] },
  { id: 14, name: 'Sarımsaklı Ekmek', price: 20, categoryIds: [1, 3, 5] },
  { id: 15, name: 'Patates Kızartması', price: 35, categoryIds: [1, 4] },
  { id: 16, name: 'Soğan Halkası', price: 30, categoryIds: [1, 4] },
  { id: 17, name: 'Çikolata Sosu', price: 15, categoryIds: [7, 8] },
  { id: 18, name: 'Dondurma Topı', price: 25, categoryIds: [7] },
  { id: 19, name: 'Fındık Parçası', price: 10, categoryIds: [7] },
  { id: 20, name: 'Tereyağı', price: 10, categoryIds: [1, 8] },
];

const defaultCategories = [
  { id: 1, name: 'Ana Yemekler', emoji: '🥩', color: '#ef4444' },
  { id: 2, name: 'Başlangıçlar', emoji: '🥗', color: '#10b981' },
  { id: 3, name: 'Pizzalar', emoji: '🍕', color: '#f97316' },
  { id: 4, name: 'Burgerler', emoji: '🍔', color: '#eab308' },
  { id: 5, name: 'Makarnalar', emoji: '🍝', color: '#a855f7' },
  { id: 6, name: 'İçecekler', emoji: '🥤', color: '#3b82f6' },
  { id: 7, name: 'Tatlılar', emoji: '🍰', color: '#ec4899' },
  { id: 8, name: 'Kahvaltı', emoji: '🍳', color: '#14b8a6' },
];

const defaultProducts = [
  { id: 1, name: 'Adana Kebap', price: 320, categoryId: 1, emoji: '🥩' },
  { id: 2, name: 'Urfa Kebap', price: 300, categoryId: 1, emoji: '🥩' },
  { id: 3, name: 'Kuzu Pirzola', price: 450, categoryId: 1, emoji: '🍖' },
  { id: 4, name: 'Tavuk Şiş', price: 220, categoryId: 1, emoji: '🍗' },
  { id: 5, name: 'Izgara Köfte', price: 250, categoryId: 1, emoji: '🥩' },
  { id: 6, name: 'Karışık Izgara', price: 480, categoryId: 1, emoji: '🥩' },
  { id: 7, name: 'Mercimek Çorbası', price: 80, categoryId: 2, emoji: '🍲' },
  { id: 8, name: 'Ezogelin Çorbası', price: 80, categoryId: 2, emoji: '🍲' },
  { id: 9, name: 'Humus', price: 90, categoryId: 2, emoji: '🫘' },
  { id: 10, name: 'Sigara Böreği', price: 120, categoryId: 2, emoji: '🥟' },
  { id: 11, name: 'Patlıcan Salatası', price: 95, categoryId: 2, emoji: '🍆' },
  { id: 12, name: 'Margarita Pizza', price: 180, categoryId: 3, emoji: '🍕' },
  { id: 13, name: 'Karışık Pizza', price: 220, categoryId: 3, emoji: '🍕' },
  { id: 14, name: 'Pepperoni Pizza', price: 210, categoryId: 3, emoji: '🍕' },
  { id: 15, name: 'Sucuklu Pizza', price: 200, categoryId: 3, emoji: '🍕' },
  { id: 16, name: 'Klasik Burger', price: 190, categoryId: 4, emoji: '🍔' },
  { id: 17, name: 'Cheese Burger', price: 210, categoryId: 4, emoji: '🍔' },
  { id: 18, name: 'Double Burger', price: 280, categoryId: 4, emoji: '🍔' },
  { id: 19, name: 'Tavuk Burger', price: 180, categoryId: 4, emoji: '🍔' },
  { id: 20, name: 'Fettuccine Alfredo', price: 190, categoryId: 5, emoji: '🍝' },
  { id: 21, name: 'Bolonez Makarna', price: 175, categoryId: 5, emoji: '🍝' },
  { id: 22, name: 'Penne Arrabbiata', price: 165, categoryId: 5, emoji: '🍝' },
  { id: 23, name: 'Kola', price: 40, categoryId: 6, emoji: '🥤' },
  { id: 24, name: 'Ayran', price: 30, categoryId: 6, emoji: '🥛' },
  { id: 25, name: 'Limonata', price: 50, categoryId: 6, emoji: '🍋' },
  { id: 26, name: 'Çay', price: 25, categoryId: 6, emoji: '🍵' },
  { id: 27, name: 'Türk Kahvesi', price: 50, categoryId: 6, emoji: '☕' },
  { id: 28, name: 'Latte', price: 70, categoryId: 6, emoji: '☕' },
  { id: 29, name: 'Cappuccino', price: 70, categoryId: 6, emoji: '☕' },
  { id: 30, name: 'Americano', price: 60, categoryId: 6, emoji: '☕' },
  { id: 31, name: 'Su', price: 15, categoryId: 6, emoji: '💧' },
  { id: 32, name: 'Künefe', price: 140, categoryId: 7, emoji: '🍮' },
  { id: 33, name: 'Sütlaç', price: 90, categoryId: 7, emoji: '🍮' },
  { id: 34, name: 'Baklava', price: 160, categoryId: 7, emoji: '🍯' },
  { id: 35, name: 'Dondurma', price: 70, categoryId: 7, emoji: '🍨' },
  { id: 36, name: 'Serpme Kahvaltı', price: 350, categoryId: 8, emoji: '🍳' },
  { id: 37, name: 'Menemen', price: 120, categoryId: 8, emoji: '🍳' },
  { id: 38, name: 'Sahanda Yumurta', price: 100, categoryId: 8, emoji: '🥚' },
];

const defaultTables = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: `Masa ${i + 1}`,
  capacity: [2,4,4,6,2,4,8,4,2,6,4,4,2,8,4,6,2,4,10,6][i],
  zone: i < 8 ? 'İç Mekan' : i < 16 ? 'Dış Mekan' : 'VIP',
  status: 'empty',
  order: null,
  startTime: null,
}));

const defaultStaff = [
  { id: 1, name: 'Ahmet Yılmaz', role: 'admin', pin: '1234', active: true },
  { id: 2, name: 'Mehmet Demir', role: 'kasiyer', pin: '5678', active: true },
  { id: 3, name: 'Ayşe Kaya', role: 'garson', pin: '9012', active: true },
  { id: 4, name: 'Fatma Çelik', role: 'mutfak', pin: '3456', active: true },
  { id: 5, name: 'Ali Öztürk', role: 'garson', pin: '7890', active: true },
];

const loadState = () => {
  try {
    const saved = localStorage.getItem('restopos_state_v2');
    if (saved) return JSON.parse(saved);
  } catch (e) { console.error(e); }
  return null;
};

// Tüm alanlar için varsayılan değerler
const defaultState = {
  categories: defaultCategories,
  products: defaultProducts,
  extras: defaultExtras,
  tables: defaultTables,
  staff: defaultStaff,
  orders: [],
  stockMovements: [],
  kitchenOrders: [],
  notifications: [],
  customers: [],
  completedOrders: [],
  canceledOrders: [],
  logs: [],
  expenses: [],
  lostItems: [],
  monthlyStats: {},
  settings: {
    restaurantName: 'RestoPOS',
    address: 'İstanbul, Türkiye',
    phone: '0212 555 00 00',
    taxRate: 10,
    currency: '₺',
    receiptFooter: 'Afiyet olsun! Teşekkür ederiz.',
    networkMode: 'server',
    serverIp: '',
  },
  currentUser: defaultStaff[0],
};

// Kayıtlı state varsa default ile merge et (eksik alanları tamamla)
const savedState = loadState();
const initialState = savedState
  ? {
      ...defaultState,
      ...savedState,
      // Kritik dizilerin her zaman dizi olmasını garantile
      notifications: Array.isArray(savedState.notifications) ? savedState.notifications : [],
      stockMovements: Array.isArray(savedState.stockMovements) ? savedState.stockMovements : [],
      orders: Array.isArray(savedState.orders) ? savedState.orders : [],
      kitchenOrders: Array.isArray(savedState.kitchenOrders) ? savedState.kitchenOrders : [],
      customers: Array.isArray(savedState.customers) ? savedState.customers : [],
      completedOrders: Array.isArray(savedState.completedOrders) ? savedState.completedOrders : [],
      canceledOrders: Array.isArray(savedState.canceledOrders) ? savedState.canceledOrders : [],
      logs: Array.isArray(savedState.logs) ? savedState.logs : [],
      expenses: Array.isArray(savedState.expenses) ? savedState.expenses : [],
      lostItems: Array.isArray(savedState.lostItems) ? savedState.lostItems : [],
      extras: Array.isArray(savedState.extras) ? savedState.extras : defaultExtras,
      staff: Array.isArray(savedState.staff) ? savedState.staff : defaultStaff,
      tables: Array.isArray(savedState.tables) ? savedState.tables : defaultTables,
      products: Array.isArray(savedState.products) ? savedState.products : defaultProducts,
      categories: Array.isArray(savedState.categories) ? savedState.categories : defaultCategories,
      monthlyStats: (savedState.monthlyStats && typeof savedState.monthlyStats === 'object') ? savedState.monthlyStats : {},
      // Settings her zaman tam olsun
      settings: { ...defaultState.settings, ...(savedState.settings || {}) },
    }
  : defaultState;


// BroadcastChannel for multi-tab sync
let channel = null;
try { channel = new BroadcastChannel('restopos_sync'); } catch(e) {}

function reducer(state, action) {
  switch (action.type) {
    case 'SYNC_STATE': return { ...action.payload };

    case 'ADD_TO_CART': {
      const { tableId, product, selectedExtras = [], note = '' } = action.payload;
      const extrasCost = selectedExtras.reduce((s, e) => s + e.price, 0);
      const itemId = `${product.id}_${Date.now()}`;
      const tables = state.tables.map(t => {
        if (t.id !== tableId) return t;
        const order = t.order || { items: [], discount: 0, note: '' };
        const newItem = {
          itemId, productId: product.id, name: product.name,
          price: product.price, qty: 1, note,
          emoji: product.emoji, extras: selectedExtras,
          extrasTotal: extrasCost,
        };
        return {
          ...t, status: 'occupied',
          order: { ...order, items: [...order.items, newItem] },
          startTime: t.startTime || new Date().toISOString()
        };
      });
      const notification = {
        id: Date.now(), type: 'order',
        message: `${state.tables.find(t=>t.id===tableId)?.name}: ${product.name} eklendi`,
        time: new Date().toISOString(), read: false
      };
      return { ...state, tables, notifications: [notification, ...state.notifications].slice(0, 50) };
    }
    case 'REMOVE_FROM_CART': {
      const { tableId, itemId } = action.payload;
      const tables = state.tables.map(t => {
        if (t.id !== tableId || !t.order) return t;
        const items = t.order.items.filter(i => i.itemId !== itemId);
        if (items.length === 0) return { ...t, status: 'empty', order: null, startTime: null };
        return { ...t, order: { ...t.order, items } };
      });
      return { ...state, tables };
    }
    case 'UPDATE_QTY': {
      const { tableId, itemId, qty } = action.payload;
      const tables = state.tables.map(t => {
        if (t.id !== tableId || !t.order) return t;
        const items = qty <= 0
          ? t.order.items.filter(i => i.itemId !== itemId)
          : t.order.items.map(i => i.itemId === itemId ? { ...i, qty } : i);
        if (items.length === 0) return { ...t, status: 'empty', order: null, startTime: null };
        return { ...t, order: { ...t.order, items } };
      });
      return { ...state, tables };
    }
    case 'UPDATE_ITEM_NOTE': {
      const { tableId, itemId, note } = action.payload;
      const tables = state.tables.map(t => {
        if (t.id !== tableId || !t.order) return t;
        const items = t.order.items.map(i => i.itemId === itemId ? { ...i, note } : i);
        return { ...t, order: { ...t.order, items } };
      });
      return { ...state, tables };
    }
    case 'SEND_TO_KITCHEN': {
      const table = state.tables.find(t => t.id === action.payload);
      if (!table?.order) return state;
      const kitchenOrder = {
        id: Date.now(), tableId: table.id, tableName: table.name,
        items: table.order.items.map(i => ({ ...i })),
        status: 'new', time: new Date().toISOString(),
        staff: state.currentUser?.name || '',
      };
      const notification = {
        id: Date.now() + 1, type: 'kitchen',
        message: `🍳 ${table.name} siparişi mutfağa gönderildi`,
        time: new Date().toISOString(), read: false
      };
      return {
        ...state,
        kitchenOrders: [kitchenOrder, ...state.kitchenOrders],
        notifications: [notification, ...state.notifications].slice(0, 50)
      };
    }
    case 'UPDATE_KITCHEN_STATUS': {
      const { orderId, status } = action.payload;
      const order = state.kitchenOrders.find(o => o.id === orderId);
      const kitchenOrders = state.kitchenOrders.map(o => o.id === orderId ? { ...o, status } : o);
      const notification = order ? {
        id: Date.now(), type: 'kitchen',
        message: `${order.tableName}: ${status === 'preparing' ? '👨‍🍳 Hazırlanıyor' : '✅ Hazır!'}`,
        time: new Date().toISOString(), read: false
      } : null;
      return {
        ...state, kitchenOrders,
        notifications: notification ? [notification, ...state.notifications].slice(0, 50) : state.notifications
      };
    }
    case 'REMOVE_KITCHEN_ORDER':
      return { ...state, kitchenOrders: state.kitchenOrders.filter(o => o.id !== action.payload) };

    case 'COMPLETE_ORDER': {
      const { tableId, paymentMethod, discount } = action.payload;
      const table = state.tables.find(t => t.id === tableId);
      if (!table?.order) return state;
      const subtotal = table.order.items.reduce((sum, i) => sum + (i.price + (i.extrasTotal || 0)) * i.qty, 0);
      const discountAmount = discount || 0;
      const tax = (subtotal - discountAmount) * (state.settings.taxRate / 100);
      const total = subtotal - discountAmount + tax;
      const completedOrder = {
        id: Date.now(), tableId, tableName: table.name,
        items: table.order.items, subtotal, discount: discountAmount, tax, total,
        paymentMethod, time: new Date().toISOString(),
        staff: state.currentUser?.name || 'Bilinmiyor',
      };
      const tables = state.tables.map(t => t.id === tableId ? { ...t, status: 'empty', order: null, startTime: null } : t);
      
      const newLog = { id: Date.now(), time: new Date().toISOString(), user: state.currentUser?.name || 'Sistem', action: 'Ödeme Alındı', detail: `${table.name} - ${total.toFixed(2)}${state.settings.currency}` };
      
      const currentMonth = new Date().toISOString().slice(0, 7);
      const prevStats = state.monthlyStats || {};
      const monthData = prevStats[currentMonth] || { total: 0, count: 0, cash: 0, card: 0 };
      const updatedMonthlyStats = {
        ...prevStats,
        [currentMonth]: {
          total: monthData.total + total,
          count: monthData.count + 1,
          cash: monthData.cash + (paymentMethod === 'cash' ? total : 0),
          card: monthData.card + (paymentMethod === 'card' ? total : 0)
        }
      };

      return { 
        ...state, 
        tables, 
        monthlyStats: updatedMonthlyStats,
        completedOrders: [completedOrder, ...state.completedOrders].slice(0, 2000), 
        logs: [newLog, ...state.logs].slice(0, 500) 
      };
    }
    case 'CANCEL_ORDER': {
      const { tableId, reason } = action.payload;
      const table = state.tables.find(t => t.id === tableId);
      if (!table?.order) return state;
      const canceledOrder = {
        id: Date.now(), tableId, tableName: table.name,
        items: table.order.items, reason, time: new Date().toISOString(),
        staff: state.currentUser?.name || 'Bilinmiyor',
      };
      const tables = state.tables.map(t => t.id === tableId ? { ...t, status: 'empty', order: null, startTime: null } : t);
      const newLog = { id: Date.now() + 1, time: new Date().toISOString(), user: state.currentUser?.name || 'Sistem', action: 'Sipariş İptali', detail: `${table.name} iptal edildi. Sebep: ${reason}` };
      return { ...state, tables, canceledOrders: [canceledOrder, ...(state.canceledOrders || [])].slice(0, 500), logs: [newLog, ...state.logs].slice(0, 500) };
    }
    case 'REFUND_ORDER': {
      const { orderId, reason } = action.payload;
      const order = state.completedOrders.find(o => o.id === orderId);
      if (!order) return state;
      const canceledOrder = { ...order, reason, time: new Date().toISOString() };
      const completedOrders = state.completedOrders.filter(o => o.id !== orderId);
      const newLog = { id: Date.now(), time: new Date().toISOString(), user: state.currentUser?.name || 'Sistem', action: 'İade', detail: `#${String(orderId).slice(-4)} iade edildi. Sebep: ${reason}` };
      return { ...state, completedOrders, canceledOrders: [canceledOrder, ...(state.canceledOrders || [])].slice(0, 500), logs: [newLog, ...state.logs].slice(0, 500) };
    }
    case 'MOVE_TABLE': {
      const { fromId, toId } = action.payload;
      const from = state.tables.find(t => t.id === fromId);
      const tables = state.tables.map(t => {
        if (t.id === toId) return { ...t, status: from.status, order: from.order, startTime: from.startTime };
        if (t.id === fromId) return { ...t, status: 'empty', order: null, startTime: null };
        return t;
      });
      return { ...state, tables };
    }
    case 'MERGE_TABLES': {
      const { sourceId, targetId } = action.payload;
      const source = state.tables.find(t => t.id === sourceId);
      const target = state.tables.find(t => t.id === targetId);
      if (!source?.order) return state;
      const mergedItems = [...(target?.order?.items || []), ...source.order.items];
      const tables = state.tables.map(t => {
        if (t.id === targetId) return { ...t, status: 'occupied', order: { items: mergedItems, discount: 0, note: '' }, startTime: t.startTime || source.startTime };
        if (t.id === sourceId) return { ...t, status: 'empty', order: null, startTime: null };
        return t;
      });
      return { ...state, tables };
    }
    case 'SET_TABLE_STATUS': {
      const { tableId, status } = action.payload;
      return { ...state, tables: state.tables.map(t => t.id === tableId ? { ...t, status } : t) };
    }
    case 'ADD_TABLE': {
      const newId = Math.max(...state.tables.map(t => t.id), 0) + 1;
      return { ...state, tables: [...state.tables, { id: newId, name: action.payload.name || `Masa ${newId}`, capacity: action.payload.capacity || 4, zone: action.payload.zone || 'İç Mekan', status: 'empty', order: null, startTime: null }] };
    }
    case 'UPDATE_TABLE': {
      return { ...state, tables: state.tables.map(t => t.id === action.payload.id ? { ...t, ...action.payload } : t) };
    }
    case 'REMOVE_TABLE':
      return { ...state, tables: state.tables.filter(t => t.id !== action.payload) };
    case 'MOVE_TABLE': {
      const { fromId, toId } = action.payload;
      const fromTable = state.tables.find(t => t.id === fromId);
      const toTable = state.tables.find(t => t.id === toId);
      if (!fromTable || !toTable || fromTable.status !== 'occupied' || toTable.status !== 'empty') return state;
      
      const newLog = { id: Date.now(), time: new Date().toISOString(), user: state.currentUser?.name || 'Sistem', action: 'Masa Taşıma', detail: `${fromTable.name} -> ${toTable.name}` };
      
      return {
        ...state,
        tables: state.tables.map(t => {
          if (t.id === fromId) return { ...t, status: 'empty', order: null, startTime: null };
          if (t.id === toId) return { ...t, status: 'occupied', order: fromTable.order, startTime: fromTable.startTime };
          return t;
        }),
        logs: [newLog, ...(state.logs || [])].slice(0, 500)
      };
    }
    case 'MERGE_TABLES': {
      const { sourceId, targetId } = action.payload;
      const source = state.tables.find(t => t.id === sourceId);
      const target = state.tables.find(t => t.id === targetId);
      if (!source || !target || source.status !== 'occupied') return state;

      const newLog = { id: Date.now(), time: new Date().toISOString(), user: state.currentUser?.name || 'Sistem', action: 'Masa Birleştirme', detail: `${source.name} + ${target.name}` };
      
      let mergedOrder = target.order ? { ...target.order } : { items: [], time: new Date() };
      
      // Merge items
      source.order.items.forEach(sourceItem => {
        const existing = mergedOrder.items.find(i => i.itemId === sourceItem.itemId && JSON.stringify(i.extras) === JSON.stringify(sourceItem.extras));
        if (existing) { existing.qty += sourceItem.qty; } else { mergedOrder.items.push({ ...sourceItem }); }
      });

      return {
        ...state,
        tables: state.tables.map(t => {
          if (t.id === sourceId) return { ...t, status: 'empty', order: null, startTime: null };
          if (t.id === targetId) return { ...t, status: 'occupied', order: mergedOrder, startTime: target.startTime || source.startTime };
          return t;
        }),
        logs: [newLog, ...(state.logs || [])].slice(0, 500)
      };
    }
    case 'ADD_PRODUCT': {
      const newId = Math.max(...state.products.map(p => p.id), 0) + 1;
      return { ...state, products: [...state.products, { ...action.payload, id: newId }] };
    }
    case 'UPDATE_PRODUCT':
      return { ...state, products: state.products.map(p => p.id === action.payload.id ? { ...p, ...action.payload } : p) };
    case 'DELETE_PRODUCT':
      return { ...state, products: state.products.filter(p => p.id !== action.payload) };
    case 'ADD_CATEGORY': {
      const newId = Math.max(...state.categories.map(c => c.id), 0) + 1;
      return { ...state, categories: [...state.categories, { ...action.payload, id: newId }] };
    }
    case 'UPDATE_CATEGORY':
      return { ...state, categories: state.categories.map(c => c.id === action.payload.id ? { ...c, ...action.payload } : c) };
    case 'DELETE_CATEGORY':
      return { ...state, categories: state.categories.filter(c => c.id !== action.payload) };
    case 'ADD_EXTRA': {
      const newId = Math.max(...state.extras.map(e => e.id), 0) + 1;
      return { ...state, extras: [...state.extras, { ...action.payload, id: newId }] };
    }
    case 'UPDATE_EXTRA':
      return { ...state, extras: state.extras.map(e => e.id === action.payload.id ? { ...e, ...action.payload } : e) };
    case 'DELETE_EXTRA':
      return { ...state, extras: state.extras.filter(e => e.id !== action.payload) };
    case 'ADD_STAFF': {
      const newId = Math.max(...state.staff.map(s => s.id), 0) + 1;
      return { ...state, staff: [...state.staff, { ...action.payload, id: newId }] };
    }
    case 'UPDATE_STAFF':
      return { ...state, staff: state.staff.map(s => s.id === action.payload.id ? { ...s, ...action.payload } : s) };
    case 'DELETE_STAFF':
      return { ...state, staff: state.staff.filter(s => s.id !== action.payload) };
    case 'ADD_CUSTOMER': {
      const newId = Math.max(...state.customers.map(c => c.id), 0) + 1;
      return { ...state, customers: [...state.customers, { ...action.payload, id: newId }] };
    }
    case 'UPDATE_SETTINGS': {
      const newLog = { id: Date.now(), time: new Date().toISOString(), user: state.currentUser?.name || 'Sistem', action: 'Ayarlar Güncellendi', detail: 'Sistem ayarları değiştirildi' };
      return { ...state, settings: { ...state.settings, ...action.payload }, logs: [newLog, ...state.logs].slice(0, 500) };
    }
    case 'ADD_EXPENSE': {
      const newId = Math.max(...(state.expenses?.map(e => e.id) || [0]), 0) + 1;
      const newLog = { id: Date.now(), time: new Date().toISOString(), user: state.currentUser?.name || 'Sistem', action: 'Gider Eklendi', detail: `${action.payload.amount}₺ - ${action.payload.category}` };
      return { ...state, expenses: [{ ...action.payload, id: newId, time: new Date().toISOString(), staff: state.currentUser?.name }, ...(state.expenses || [])], logs: [newLog, ...state.logs].slice(0, 500) };
    }
    case 'DELETE_EXPENSE':
      return { ...state, expenses: state.expenses.filter(e => e.id !== action.payload) };
    case 'ADD_LOST_ITEM': {
      const newId = Math.max(...(state.lostItems?.map(i => i.id) || [0]), 0) + 1;
      return { ...state, lostItems: [{ ...action.payload, id: newId, time: new Date().toISOString(), staff: state.currentUser?.name, status: 'found' }, ...(state.lostItems || [])] };
    }
    case 'UPDATE_LOST_ITEM':
      return { ...state, lostItems: state.lostItems.map(i => i.id === action.payload.id ? { ...i, ...action.payload } : i) };
    case 'SET_USER':
      return { ...state, currentUser: action.payload };
    case 'ADD_STOCK_MOVEMENT': {
      const movement = {
        id: Date.now(),
        time: new Date().toISOString(),
        itemId: action.payload.itemId,
        itemName: action.payload.itemName,
        type: action.payload.type, // 'in' | 'out'
        amount: action.payload.amount,
        unit: action.payload.unit,
        supplier: action.payload.supplier || '',
        note: action.payload.note || '',
        staff: state.currentUser?.name || 'Sistem',
        price: action.payload.price || 0,
      };
      return { ...state, stockMovements: [movement, ...state.stockMovements].slice(0, 2000) };
    }
    case 'MARK_NOTIFICATIONS_READ':
      return { ...state, notifications: state.notifications.map(n => ({ ...n, read: true })) };
    default: return state;
  }
}

import { useLocalSync } from './LocalSync';
import { useRef } from 'react';

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { sendUpdate } = useLocalSync(state.settings?.networkMode, dispatch);

  // sendUpdate ref: her zaman güncel fonksiyona referans, dependency sorununu çözer
  const sendUpdateRef = useRef(sendUpdate);
  useEffect(() => { sendUpdateRef.current = sendUpdate; }, [sendUpdate]);

  // Save to localStorage - sendUpdate dependency'den çıkarıldı (sonsuz döngü önlendi)
  useEffect(() => {
    try {
      localStorage.setItem('restopos_state_v2', JSON.stringify(state));
    } catch(err) {
      console.warn('localStorage doldu');
    }

    // Yerel ağa yayınla (sadece client modunda çalışır, server'da socket açık değil)
    sendUpdateRef.current(state);

    if (channel) {
      try { channel.postMessage({ type: 'sync', state }); } catch(e) {}
    }
  }, [state]); // Sadece state → sonsuz döngü YOK

  // Listen for sync from other tabs
  useEffect(() => {
    if (!channel) return;
    const handler = (e) => {
      if (e.data?.type === 'sync') {
        dispatch({ type: 'SYNC_STATE', payload: e.data.state });
      }
    };
    channel.addEventListener('message', handler);
    return () => channel.removeEventListener('message', handler);
  }, []);

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
