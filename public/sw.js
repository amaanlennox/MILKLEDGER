
const DB_NAME = 'MilkDiaryDB';
const DB_VERSION = 1;
const STORE_NAME = 'keyval';

function getDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      // @ts-ignore
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

function get(key) {
  return getDb().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });
}

function set(key, value) {
  return getDb().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(value, key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });
}

self.addEventListener('periodicsync', (event) => {
  // @ts-ignore
  if (event.tag === 'daily-entry-check') {
    // @ts-ignore
    event.waitUntil(checkAndNotify());
  }
});

async function checkAndNotify() {
  const now = new Date();
  const hour = now.getHours();

  const isAfterTime = hour > 21 || (hour === 21 && now.getMinutes() >= 30);

  if (!isAfterTime) return;

  try {
    const [customers, entries, lastNotification] = await Promise.all([
      get('customers'),
      get('entries'),
      get('lastNotificationDate'),
    ]);

    const todayStr = now.toISOString().split('T')[0];
    if (lastNotification === todayStr) {
      return; 
    }

    if (!customers || customers.length === 0) {
      return;
    }

    const entriesToday = (entries || []).filter((e) => e.date === todayStr);
    const enteredCustomerIds = new Set(entriesToday.map((e) => e.customerId));

    const totalCustomers = customers.length;
    
    if (enteredCustomerIds.size < totalCustomers) {
      // @ts-ignore
      self.registration.showNotification('Pending Milk Entries', {
        body: 'Some customer entries for today are still missing.',
        icon: '/icon-192x192.png',
      });
      await set('lastNotificationDate', todayStr);
    }
  } catch (e) {
    console.error('Failed to check and notify', e);
  }
}

self.addEventListener('notificationclick', (event) => {
  // @ts-ignore
  event.notification.close();
  // @ts-ignore
  event.waitUntil(
    // @ts-ignore
    clients.matchAll({ type: 'window' }).then((clientList) => {
      for (const client of clientList) {
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      // @ts-ignore
      if (clients.openWindow) {
        // @ts-ignore
        return clients.openWindow('/');
      }
    })
  );
});

self.addEventListener('install', (event) => {
    // @ts-ignore
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    // @ts-ignore
  event.waitUntil(self.clients.claim());
});
