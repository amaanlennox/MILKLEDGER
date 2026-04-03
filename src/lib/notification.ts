import { get, set } from './db';

// This function should be called once, e.g., in a top-level component.
export async function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        try {
            await navigator.serviceWorker.register('/sw.js');
        } catch (error) {
            console.error('Service Worker registration failed:', error);
        }
    }
}

async function requestPermission() {
    if (!('Notification' in window)) {
        throw new Error('Notifications not supported.');
    }
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
        throw new Error('Notification permission not granted.');
    }
}

export async function enableNotifications() {
    if (!('serviceWorker' in navigator) || !('Notification' in window)) {
        throw new Error('Notifications not supported.');
    }
    // @ts-ignore
    if (!('PeriodicSyncManager' in window)) {
        throw new Error('Periodic Background Sync not supported.');
    }
    await requestPermission();

    const registration = await navigator.serviceWorker.ready;
    
    // @ts-ignore
    if ('periodicSync' in registration) {
        try {
            // @ts-ignore
            await registration.periodicSync.register('daily-entry-check', {
                minInterval: 12 * 60 * 60 * 1000, // 12 hours
            });
            await set('notificationsEnabled', true);
        } catch (error) {
            console.error('Periodic Sync registration failed:', error);
            throw new Error('Failed to set up reminders.');
        }
    } else {
        throw new Error('Periodic Background Sync not supported.');
    }
}

export async function disableNotifications() {
    if (!('serviceWorker' in navigator)) return;

    const registration = await navigator.serviceWorker.ready;
    // @ts-ignore
    if ('periodicSync' in registration) {
        try {
            // @ts-ignore
            await registration.periodicSync.unregister('daily-entry-check');
            await set('notificationsEnabled', false);
        } catch (error) {
            console.error('Periodic Sync unregistration failed:', error);
            throw new Error('Failed to disable reminders.');
        }
    }
}

export async function areNotificationsEnabled(): Promise<boolean> {
    const enabled = await get<boolean>('notificationsEnabled');
    return !!enabled;
}
