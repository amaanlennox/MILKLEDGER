// public/sw.js

const DB_NAME = 'MilkDiaryDB';
const DB_VERSION = 1;
const STORE_NAME = 'keyval';

// Function to open IndexedDB and get a value
function getFromDb(key) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = (event) => reject('DB error');
    request.onsuccess = (event) => {
      const db = event.target.result;
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const getRequest = store.get(key);
      getRequest.onsuccess = () => resolve(getRequest.result);
      getRequest.onerror = () => reject('Failed to get value');
    };
  });
}

// Function to set a value in IndexedDB
function setInDb(key, value) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = (event) => reject('DB error');
    request.onsuccess = (event) => {
      const db = event.target.result;
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const putRequest = store.put(value, key);
      putRequest.onsuccess = () => resolve();
      putRequest.onerror = () => reject('Failed to set value');
    };
  });
}


self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'daily-entry-check') {
    event.waitUntil(checkAndNotify());
  }
});

async function checkAndNotify() {
  const notificationsEnabled = await getFromDb('notificationsEnabled');
  if (!notificationsEnabled) {
    return;
  }

  const today = new Date().toISOString().split('T')[0];
  const lastNotificationDate = await getFromDb('lastNotificationDate');

  if (lastNotificationDate === today) {
    return; // Already notified today
  }
  
  const customers = await getFromDb('customers') || [];
  const entries = await getFromDb('entries') || [];

  if (customers.length === 0) {
    return;
  }

  const todayEntries = entries.filter(e => e.date === today);
  const completedCustomerIds = new Set(todayEntries.map(e => e.customerId));
  
  const totalCustomers = customers.length;
  const completedCount = completedCustomerIds.size;
  const missingCount = totalCustomers - completedCount;

  if (missingCount === 0) {
    return; // All entries are done
  }

  const now = new Date();
  const isAfter930PM = now.getHours() > 21 || (now.getHours() === 21 && now.getMinutes() >= 30);
  const completionPercentage = (completedCount / totalCustomers) * 100;
  
  const shouldNotify = isAfter930PM || (completionPercentage > 70 && missingCount > 0);

  if (shouldNotify) {
    self.registration.showNotification('Pending Milk Entries', {
      body: 'Some customer entries for today are still missing.',
    });
    await setInDb('lastNotificationDate', today);
  }
}

// When a notification is clicked, focus the client
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      if (clientList.length > 0) {
        let client = clientList[0];
        for (let i = 0; i < clientList.length; i++) {
          if (clientList[i].focused) {
            client = clientList[i];
          }
        }
        return client.focus();
      }
      return clients.openWindow('/');
    })
  );
});
