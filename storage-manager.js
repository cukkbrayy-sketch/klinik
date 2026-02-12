/**
 * Local Storage Manager
 * Mengelola penyimpanan data lokal sebagai fallback ketika API tidak tersedia
 */

class LocalStorageManager {
    constructor() {
        this.keys = {
            jadwal: 'jadwalDokter',
            notifications: 'notificationHistory',
            changelog: 'changeLog'
        };
    }

    /**
     * Save jadwal to localStorage
     */
    saveJadwal(data) {
        try {
            localStorage.setItem(this.keys.jadwal, JSON.stringify(data));
            console.log('✅ Jadwal saved to localStorage');
            return true;
        } catch (error) {
            console.warn('⚠️ Failed to save jadwal to localStorage:', error);
            return false;
        }
    }

    /**
     * Load jadwal from localStorage
     */
    loadJadwal() {
        try {
            const data = localStorage.getItem(this.keys.jadwal);
            if (data) {
                const parsed = JSON.parse(data);
                console.log('✅ Jadwal loaded from localStorage');
                return parsed;
            }
            return null;
        } catch (error) {
            console.warn('⚠️ Failed to load jadwal from localStorage:', error);
            return null;
        }
    }

    /**
     * Save notifications to localStorage
     */
    saveNotifications(data) {
        try {
            localStorage.setItem(this.keys.notifications, JSON.stringify(data));
            return true;
        } catch (error) {
            console.warn('⚠️ Failed to save notifications:', error);
            return false;
        }
    }

    /**
     * Load notifications from localStorage
     */
    loadNotifications() {
        try {
            const data = localStorage.getItem(this.keys.notifications);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.warn('⚠️ Failed to load notifications:', error);
            return [];
        }
    }

    /**
     * Save changelog to localStorage
     */
    saveChangeLog(data) {
        try {
            localStorage.setItem(this.keys.changelog, JSON.stringify(data));
            return true;
        } catch (error) {
            console.warn('⚠️ Failed to save changelog:', error);
            return false;
        }
    }

    /**
     * Load changelog from localStorage
     */
    loadChangeLog() {
        try {
            const data = localStorage.getItem(this.keys.changelog);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.warn('⚠️ Failed to load changelog:', error);
            return [];
        }
    }

    /**
     * Clear all local storage
     */
    clearAll() {
        try {
            Object.values(this.keys).forEach(key => localStorage.removeItem(key));
            console.log('✅ All local storage cleared');
            return true;
        } catch (error) {
            console.warn('⚠️ Failed to clear local storage:', error);
            return false;
        }
    }

    /**
     * Check if localStorage is available
     */
    isAvailable() {
        try {
            const test = '__localStorage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch(e) {
            return false;
        }
    }

    /**
     * Get storage usage info
     */
    getStorageInfo() {
        let total = 0;
        try {
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key)) {
                    total += localStorage[key].length + key.length;
                }
            }
            return {
                used: (total / 1024).toFixed(2) + ' KB',
                available: '5-10 MB (typical)',
                status: 'OK'
            };
        } catch (error) {
            return { status: 'ERROR', message: error.message };
        }
    }
}

// Create global instance
const Storage = new LocalStorageManager();

// Check localStorage availability on load
if (!Storage.isAvailable()) {
    console.warn('⚠️ LocalStorage is not available! Fallback mode may not work properly.');
    showAlert('⚠️ Peringatan: LocalStorage tidak tersedia', 'warning');
}
