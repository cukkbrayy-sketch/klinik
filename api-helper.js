/**
 * API Helper Functions
 * Menghandle komunikasi dengan API endpoints
 */

class ApiHelper {
    constructor() {
        this.baseUrl = APP_CONFIG.api.baseUrl;
        this.timeout = APP_CONFIG.api.timeout;
        this.retryAttempts = APP_CONFIG.api.retryAttempts;
        this.cache = new Map();
        this.csrfToken = null;
    }

    /**
     * Get CSRF token from server
     */
    async getCSRFToken() {
        if (this.csrfToken) {
            return this.csrfToken;
        }
        
        try {
            const response = await this.request(`${APP_CONFIG.api.endpoints.auth}?csrf=1`);
            if (response.csrf_token) {
                this.csrfToken = response.csrf_token;
                return this.csrfToken;
            }
        } catch (error) {
            DEBUG.warn('Failed to get CSRF token:', error);
        }
        
        return null;
    }

    /**
     * Generic API request method
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const cacheKey = `${endpoint}_${JSON.stringify(options)}`;

        // Check cache first
        if (APP_CONFIG.api.enableCache && options.method === 'GET' && this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < 60000) { // 1 minute cache
                return cached.data;
            }
        }

        const defaultOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            timeout: this.timeout
        };

        const finalOptions = { ...defaultOptions, ...options };
        
        // Add CSRF token for POST/PUT/DELETE requests
        if (finalOptions.method && ['POST', 'PUT', 'DELETE'].includes(finalOptions.method)) {
            const csrfToken = await this.getCSRFToken();
            if (csrfToken) {
                finalOptions.headers['X-CSRF-Token'] = csrfToken;
            }
        }

        try {
            const response = await this.fetchWithRetry(url, finalOptions);
            
            // Check if response is JSON before parsing
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                // Get response text to see what we actually received
                const responseText = await response.text();
                DEBUG.error('API Request failed: Non-JSON response received', {
                    url: url,
                    status: response.status,
                    contentType: contentType,
                    responseText: responseText.substring(0, 200) + (responseText.length > 200 ? '...' : '')
                });
                throw new Error(`Expected JSON response but received ${contentType || 'unknown content type'}`);
            }
            
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }

            // Cache successful GET requests
            if (APP_CONFIG.api.enableCache && options.method === 'GET') {
                this.cache.set(cacheKey, {
                    data: data,
                    timestamp: Date.now()
                });
            }

            return data;
        } catch (error) {
            DEBUG.error('API Request failed:', error);
            throw error;
        }
    }

    /**
     * Fetch with retry mechanism
     */
    async fetchWithRetry(url, options, attempt = 1) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);

            const response = await fetch(url, {
                ...options,
                signal: controller.signal
            });

            clearTimeout(timeoutId);
            
            // Check for 404 or other HTTP errors before returning
            if (response.status === 404) {
                DEBUG.error('404 Not Found:', {
                    url: url,
                    method: options.method || 'GET'
                });
                throw new Error(`API endpoint not found: ${url}`);
            }
            
            return response;
        } catch (error) {
            if (attempt < this.retryAttempts && error.name !== 'AbortError' && !error.message.includes('404')) {
                DEBUG.warn(`Retrying API request (attempt ${attempt + 1})`);
                await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
                return this.fetchWithRetry(url, options, attempt + 1);
            }
            throw error;
        }
    }

    /**
     * Clear cache
     */
    clearCache() {
        this.cache.clear();
    }

    // ===== JADWAL DOKTER METHODS =====

    /**
     * Get all doctor schedules
     */
    async getJadwal(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = `${APP_CONFIG.api.endpoints.jadwal}${queryString ? '?' + queryString : ''}`;
        return this.request(endpoint);
    }

    /**
     * Add new doctor schedule
     */
    async addJadwal(data) {
        return this.request(APP_CONFIG.api.endpoints.jadwal, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    /**
     * Update doctor schedule
     */
    async updateJadwal(id, data) {
        return this.request(APP_CONFIG.api.endpoints.jadwal, {
            method: 'PUT',
            body: JSON.stringify({ id, ...data })
        });
    }

    /**
     * Delete doctor schedule
     */
    async deleteJadwal(id) {
        return this.request(APP_CONFIG.api.endpoints.jadwal, {
            method: 'DELETE',
            body: JSON.stringify({ id })
        });
    }

    // ===== NOTIFICATION METHODS =====

    /**
     * Get notification history
     */
    async getNotifications(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const endpoint = `${APP_CONFIG.api.endpoints.notifications}${queryString ? '?' + queryString : ''}`;
        return this.request(endpoint);
    }

    /**
     * Clear all notifications
     */
    async clearNotifications() {
        return this.request(`${APP_CONFIG.api.endpoints.notifications}?clear_all=true`, {
            method: 'DELETE'
        });
    }

    // ===== AUTHENTICATION METHODS =====

    /**
     * Login user
     */
    async login(credentials) {
        return this.request(APP_CONFIG.api.endpoints.auth, {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    }

    // ===== STATISTICS METHODS =====

    /**
     * Get general statistics
     */
    async getGeneralStats() {
        return this.request(`${APP_CONFIG.api.endpoints.stats}?type=general`);
    }

    /**
     * Get statistics by poli
     */
    async getStatsByPoli() {
        return this.request(`${APP_CONFIG.api.endpoints.stats}?type=by_poli`);
    }

    /**
     * Get statistics by status
     */
    async getStatsByStatus() {
        return this.request(`${APP_CONFIG.api.endpoints.stats}?type=by_status`);
    }
}

// Create global API helper instance
const API = new ApiHelper();

// ===== REAL-TIME SYNC MECHANISM =====

// Auto-refresh interval untuk sinkronisasi data
let syncInterval;
let lastSyncTime = 0;

/**
 * Start auto-sync untuk real-time updates
 */
function startAutoSync() {
    // Clear existing interval
    if (syncInterval) {
        clearInterval(syncInterval);
    }
    
    // Sync every 30 seconds
    syncInterval = setInterval(async () => {
        try {
            await syncDataFromServer();
        } catch (error) {
            DEBUG.error('Auto-sync failed:', error);
        }
    }, 30000);
    
    DEBUG.log('Auto-sync started (30 seconds interval)');
}

/**
 * Stop auto-sync
 */
function stopAutoSync() {
    if (syncInterval) {
        clearInterval(syncInterval);
        syncInterval = null;
        DEBUG.log('Auto-sync stopped');
    }
}

/**
 * Sync data dari server
 */
async function syncDataFromServer() {
    try {
        // Get current data from server
        const response = await API.getJadwal();
        const serverData = response.data || [];
        
        // Trigger custom event for data update
        const syncEvent = new CustomEvent('dataSync', {
            detail: {
                data: serverData,
                timestamp: Date.now(),
                source: 'server'
            }
        });
        
        document.dispatchEvent(syncEvent);
        lastSyncTime = Date.now();
        
        DEBUG.log('Data synced from server:', serverData.length, 'items');
        
    } catch (error) {
        DEBUG.error('Failed to sync data from server:', error);
        throw error;
    }
}

/**
 * Manual sync trigger
 */
function forceSync() {
    DEBUG.log('Manual sync triggered');
    return syncDataFromServer();
}

/**
 * Check if online and sync
 */
function checkConnectionAndSync() {
    if (navigator.onLine) {
        syncDataFromServer();
    } else {
        DEBUG.warn('Device offline, skipping sync');
    }
}

// Listen for online/offline events
window.addEventListener('online', () => {
    DEBUG.log('Device back online, syncing...');
    syncDataFromServer();
});

window.addEventListener('offline', () => {
    DEBUG.warn('Device offline');
    stopAutoSync();
});

// Listen for visibility change (tab switch)
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && navigator.onLine) {
        // Sync when tab becomes active
        const timeSinceLastSync = Date.now() - lastSyncTime;
        if (timeSinceLastSync > 10000) { // 10 seconds
            DEBUG.log('Tab became active, syncing...');
            syncDataFromServer();
        }
    }
});

// ===== BACKWARD COMPATIBILITY FUNCTIONS =====

/**
 * Load jadwal from API only (no localStorage fallback)
 */
async function loadJadwalFromAPI() {
    try {
        const response = await API.getJadwal();
        return response.data || [];
    } catch (error) {
        DEBUG.error('Failed to load jadwal from API:', error);
        throw new Error('Gagal memuat data dari database. Silakan coba kembali.');
    }
}

/**
 * Save jadwal via API only (no localStorage fallback)
 */
async function saveJadwalToAPI(jadwal) {
    try {
        // All operations handled via individual API calls
        DEBUG.log('Jadwal operations handled via API:', jadwal);
        return true;
    } catch (error) {
        DEBUG.error('Failed to save jadwal to API:', error);
        throw new Error('Gagal menyimpan data ke database. Silakan coba kembali.');
    }
}

/**
 * Load notifications from API only
 */
async function loadNotificationsFromAPI() {
    try {
        const response = await API.getNotifications();
        return response.data || [];
    } catch (error) {
        DEBUG.error('Failed to load notifications from API:', error);
        throw new Error('Gagal memuat notifikasi dari database.');
    }
}

/**
 * Save notification via API only
 */
async function saveNotificationToAPI(notification) {
    try {
        // Notifications are automatically saved by API when operations are performed
        DEBUG.log('Notification saved via API:', notification);
        return true;
    } catch (error) {
        DEBUG.error('Failed to save notification to API:', error);
        return false;
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ApiHelper, API, loadJadwalFromAPI, saveJadwalToAPI, loadNotificationsFromAPI, saveNotificationToAPI };
}
