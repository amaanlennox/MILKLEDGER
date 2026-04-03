/**
 * A simple database helper for IndexedDB to be used inside the service worker.
 * This is a simplified version of the main app's db helper.
 */
const idb = {
    open() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('MilkDiaryDB', 1);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
            // NOTE: The upgrade logic is handled by the main app, so we don't need it here.
            // However, it's good practice to have it for robustness.
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('keyval')) {
                    db.createObjectStore('keyval');
                }
            };
        });
    },
    async get(key) {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction('keyval', 'readonly');
            const store = transaction.objectStore('keyval');
            const request = store.get(key);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }
};

/**
 * Listens for the periodic sync event to check for missed entries.
 */
self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'daily-entry-check') {
        event.waitUntil(checkEntriesAndNotify());
    }
});

/**
 * Checks for missed entries and shows a notification if needed.
 */
async function checkEntriesAndNotify() {
    // First, check if notifications are enabled by the user in the app settings.
    const notificationsEnabled = await idb.get('notificationsEnabled');
    if (!notificationsEnabled) {
        return; // User has disabled notifications, so we stop here.
    }
    
    const now = new Date();
    // Only run the check after 9:30 PM local time.
    const isAfterTime = now.getHours() > 21 || (now.getHours() === 21 && now.getMinutes() >= 30);
    
    if (!isAfterTime) {
        return; // It's too early to send a reminder.
    }

    try {
        const customers = await idb.get('customers') || [];
        const entries = await idb.get('entries') || [];

        if (customers.length === 0) {
            return; // No customers to check for.
        }

        const todayStr = now.toISOString().split('T')[0]; // Format: YYYY-MM-DD

        const customersWithEntriesToday = new Set(
            entries
                .filter(e => e.date === todayStr)
                .map(e => e.customerId)
        );
        
        // If all entries for today have been made, there's nothing to do.
        if (customersWithEntriesToday.size === customers.length) {
            return;
        }

        // If we reach here, it's after 9:30 PM and some entries are missing. Time to notify.
        const lang = await idb.get('language') || 'en';
        const title = lang === 'hi' ? 'लंबित दूध प्रविष्टियाँ' : 'Pending Milk Entries';
        const body = lang === 'hi' ? 'आज के लिए कुछ ग्राहकों की प्रविष्टियाँ अभी भी गायब हैं।' : 'Some customer entries for today are still missing.';
        
        // Show the notification. The tag ensures that we don't stack up multiple reminders.
        await self.registration.showNotification(title, {
            body: body,
            tag: 'missed-entries-notification'
        });

    } catch (error) {
        // Log any errors, but don't crash the service worker.
        console.error('Error checking entries for notification:', error);
    }
}


/**
 * Handles what happens when a user clicks on the notification.
 */
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    const urlToOpen = new URL('/daily-entry', self.location.origin).href;

    // This logic finds an open window for the app and focuses it,
    // or opens a new one if not found.
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                // A simple check to find a client for the app's origin.
                if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
                    // Navigate to the daily entry page if not already there, then focus.
                    client.navigate(urlToOpen);
                    return client.focus();
                }
            }
            // If no client window is found, open a new one.
            if (clients.openWindow) {
                return clients.openWindow(urlToOpen);
            }
        })
    );
});
