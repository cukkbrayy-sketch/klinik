/**
 * KONFIGURASI APLIKASI - Sistem Jadwal Dokter
 * 
 * File ini berisi konfigurasi dan variabel yang bisa diubah
 * untuk customize aplikasi sesuai kebutuhan
 * 
 * Cara menggunakan:
 * 1. Edit nilai-nilai di bawah sesuai kebutuhan
 * 2. Simpan file
 * 3. Refresh browser
 * 4. Perubahan akan otomatis diterapkan
 */

// ===== KONFIGURASI APLIKASI =====
const APP_CONFIG = {
  // ===== APLIKASI =====
  appName: "Sistem Jadwal Dokter",
  appVersion: "2.0",
  appDescription: "Manajemen Jadwal Praktik Medis",
  
  // ===== WARNA BRAND =====
  colors: {
    primary: "#0d6efd",      // Biru
    success: "#198754",      // Hijau
    danger: "#dc3545",       // Merah
    warning: "#ffc107",      // Kuning
    info: "#0dcaf0",         // Cyan
    dark: "#212529",         // Gelap
    light: "#f8f9fa"         // Terang
  },

  // ===== TEKS & LABEL =====
  labels: {
    appTitle: "Sistem Jadwal Dokter",
    loginTitle: "Login Sistem",
    adminDashboard: "Dashboard Admin",
    pasienDashboard: "Jadwal Dokter",
    
    formLabels: {
      namaDokter: "Nama Dokter",
      poli: "Poli/Spesialisasi",
      jamPraktik: "Jam Praktik",
      status: "Status",
      role: "Masuk Sebagai"
    },

    buttons: {
      login: "Masuk",
      tambah: "Tambah Jadwal",
      edit: "Edit",
      hapus: "Hapus",
      hapusSemua: "Hapus Semua",
      export: "Export",
      search: "Cari",
      reset: "Reset",
      logout: "Keluar",
      simpan: "Simpan",
      batal: "Batal"
    },

    messages: {
      berhasilTambah: "berhasil ditambahkan!",
      berhasilEdit: "berhasil diperbarui!",
      berhasilHapus: "berhasil dihapus!",
      berhasilExport: "Data berhasil diexport!",
      tidakAdaData: "Belum ada data jadwal",
      tidakDitemukan: "Tidak ada data yang sesuai",
      libur: "Dokter sedang libur, tidak bisa membuat janji"
    },

    statusOptions: {
      hadir: "Hadir",
      libur: "Libur",
      terlambat: "Terlambat"
    },

    roleOptions: {
      admin: "Admin",
      pasien: "Pasien"
    }
  },

  // ===== PENGATURAN STORAGE =====
  storage: {
    key: "jadwalDokter",        // Key untuk localStorage (legacy)
    useLocalStorage: false,      // Nonaktifkan localStorage, gunakan database
    autoSave: true,              // Auto save setiap perubahan
    backupKey: "jadwalBackup"    // Key untuk backup data (legacy)
  },

  // ===== API CONFIGURATION =====
  api: {
    // Use relative paths to avoid CORS issues
    // This will automatically use the current domain and path
    baseUrl: (() => {
      // Get the current path and remove trailing slash
      let pathname = window.location.pathname.split('/').filter(Boolean);
      
      // Find the 'klinik' folder index
      const klinikIndex = pathname.indexOf('klinik');
      
      if (klinikIndex !== -1) {
        // Remove everything after 'klinik' to get the base path
        pathname = pathname.slice(0, klinikIndex + 1);
      }
      
      // Build the base URL
      const basePath = '/' + pathname.join('/');
      return window.location.origin + basePath + '/api';
    })(),
    endpoints: {
      jadwal: "/jadwal.php",           // Endpoint untuk jadwal dokter
      notifications: "/notifications.php", // Endpoint untuk notifikasi
      auth: "/auth.php",               // Endpoint untuk autentikasi
      stats: "/stats.php"              // Endpoint untuk statistik
    },
    timeout: 10000,              // Request timeout (ms)
    retryAttempts: 3,            // Jumlah retry jika gagal
    enableCache: true            // Enable response cache
  },

  // ===== PENGATURAN VALIDASI =====
  validation: {
    minNamaLength: 3,            // Min karakter nama dokter
    maxNamaLength: 100,          // Max karakter nama dokter
    minPoliLength: 2,            // Min karakter poli
    maxPoliLength: 50,           // Max karakter poli
    requireAllFields: true,      // Wajib semua field terisi
    trimInput: true              // Hapus spasi di awal/akhir
  },

  // ===== PENGATURAN NOTIFIKASI =====
  notifications: {
    autoClose: true,             // Auto close notification
    autoCloseDelay: 4000,        // Delay auto close (ms)
    showIcon: true,              // Tampilkan icon
    position: "top",             // Posisi: top, bottom
    animation: true              // Animasi notification
  },

  // ===== PENGATURAN TABEL =====
  table: {
    rowsPerPage: 10,             // Baris per halaman (future)
    sortBy: "nama",              // Sort default
    sortOrder: "asc",            // Urutan: asc, desc
    enablePagination: false,     // Pagination (future)
    enableResponsive: true       // Responsive table
  },

  // ===== PENGATURAN EXPORT =====
  export: {
    format: "csv",               // Format: csv, excel, pdf (future)
    includeHeader: true,         // Include header row
    filename: "jadwal_dokter",   // Nama file (tanpa extension)
    addTimestamp: true           // Tambahkan timestamp di filename
  },

  // ===== PENGATURAN UI =====
  ui: {
    animationEnabled: true,      // Aktifkan animasi
    transitionSpeed: 300,        // Speed transition (ms)
    borderRadius: 10,            // Border radius (px)
    shadowLevel: "md",           // Shadow level: xs, sm, md, lg, xl
    responsive: true,            // Responsive design
    darkMode: false              // Dark mode
  },

  // ===== PENGATURAN PASIEN =====
  pasien: {
    showStatistics: true,        // Tampilkan stats
    enableSearch: true,          // Aktifkan search
    enableBooking: true,         // Aktifkan buat janji
    requireConfirmation: true    // Perlu konfirmasi booking
  },

  // ===== DATA DEFAULT =====
  defaultData: [
    {
      nama: "dr. Andi",
      poli: "Umum",
      jam: "08.00-12.00",
      status: "Hadir"
    },
    {
      nama: "dr. Maria",
      poli: "Anak",
      jam: "09.00-13.00",
      status: "Libur"
    }
  ],

  // ===== PENGATURAN LANJUTAN =====
  advanced: {
    enableDebugMode: false,      // Debug mode di console
    enableConsoleLog: true,      // Log di console
    enableErrorReporting: false, // Report error (future)
    maxDataSize: 5242880,        // Max data size (5MB)
    enableAutoBackup: false,     // Auto backup (future)
    backupInterval: 3600000      // Backup interval (1 jam)
  }
};

// ===== APLIKASI KONFIGURASI =====
const APP_SETTINGS = {
  // ===== PENGATURAN TAMPILAN =====
  display: {
    theme: "light",              // light, dark, auto
    language: "id",              // id, en
    dateFormat: "dd-mm-yyyy",    // Date format
    timeFormat: "24h"            // 12h, 24h
  },

  // ===== PENGATURAN AKSES =====
  access: {
    requirePassword: false,      // Perlu password (future)
    enableGuestAccess: true,     // Guest access
    sessionTimeout: null,        // Timeout session (ms)
    rememberRole: true           // Remember role yang dipilih
  },

  // ===== PENGATURAN FITUR =====
  features: {
    enableSearch: true,
    enableFilter: true,
    enableEdit: true,
    enableDelete: true,
    enableExport: true,
    enablePrint: true,
    enableNotifications: true,
    enableValidation: true
  }
};

// ===== HELPER FUNCTIONS =====

/**
 * Get configuration value
 * @param {string} key - Config key (dot notation)
 * @returns {*} Configuration value
 * 
 * Usage:
 * getConfig('colors.primary')
 * getConfig('labels.buttons.login')
 */
function getConfig(key) {
  const keys = key.split('.');
  let value = APP_CONFIG;
  for (let k of keys) {
    value = value[k];
    if (value === undefined) return null;
  }
  return value;
}

/**
 * Set configuration value
 * @param {string} key - Config key (dot notation)
 * @param {*} value - New value
 * 
 * Usage:
 * setConfig('colors.primary', '#ff0000')
 */
function setConfig(key, value) {
  const keys = key.split('.');
  let obj = APP_CONFIG;
  for (let i = 0; i < keys.length - 1; i++) {
    obj = obj[keys[i]];
  }
  obj[keys[keys.length - 1]] = value;
}

/**
 * Get label text
 * @param {string} key - Label key
 * @returns {string} Label text
 */
function getLabel(key) {
  const keys = key.split('.');
  let value = APP_CONFIG.labels;
  for (let k of keys) {
    value = value[k];
    if (value === undefined) return key;
  }
  return value;
}

/**
 * Apply theme changes
 * @param {string} property - CSS property
 * @param {string} value - CSS value
 */
function applyTheme(property, value) {
  document.documentElement.style.setProperty(`--${property}`, value);
}

/**
 * Export configuration to JSON
 * @returns {string} JSON string
 */
function exportConfig() {
  return JSON.stringify(APP_CONFIG, null, 2);
}

/**
 * Import configuration from JSON
 * @param {string} json - JSON string
 */
function importConfig(json) {
  try {
    const config = JSON.parse(json);
    Object.assign(APP_CONFIG, config);
    return true;
  } catch (e) {
    console.error("Invalid JSON config:", e);
    return false;
  }
}

/**
 * Reset configuration to default
 */
function resetConfig() {
  if (confirm("Reset konfigurasi ke default?")) {
    localStorage.removeItem("jadwalDokter");
    location.reload();
  }
}

// ===== DEBUG TOOLS =====
const DEBUG = {
  log: function(message, data = null) {
    if (APP_CONFIG.advanced.enableConsoleLog) {
      console.log(`[${new Date().toLocaleTimeString()}] ${message}`, data || '');
    }
  },

  warn: function(message, data = null) {
    if (APP_CONFIG.advanced.enableConsoleLog) {
      console.warn(`[${new Date().toLocaleTimeString()}] ${message}`, data || '');
    }
  },

  error: function(message, data = null) {
    if (APP_CONFIG.advanced.enableConsoleLog) {
      console.error(`[${new Date().toLocaleTimeString()}] ${message}`, data || '');
    }
  },

  info: function() {
    console.table(APP_CONFIG);
  }
};

// ===== INISIALISASI =====
document.addEventListener('DOMContentLoaded', function() {
  DEBUG.log('Aplikasi dimulai', APP_CONFIG.appName);
  
  // Apply theme colors jika dark mode enabled
  if (APP_SETTINGS.display.theme === 'dark' || 
      (APP_SETTINGS.display.theme === 'auto' && 
       window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.body.classList.add('dark-mode');
  }
});

// ===== EXPORT =====
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { APP_CONFIG, APP_SETTINGS, getConfig, setConfig, getLabel };
}
