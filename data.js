// Data jadwal dokter - moved to database (no longer needed in frontend)
// Jadwal Awal - kept for reference only
const jadwalAwal = [
  { nama: "dr. Salvera Kaunang", poli: "Poliklinik Umum", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Poli Umum Lantai 1" },
  { nama: "dr. T.H Simanjuntak, Sp.PD", poli: "Spesialis Penyakit Dalam", jam: "09.00-13.00", status: "Hadir", tanggal: "", keterangan: "Poli Penyakit Dalam Lantai 2" },
  { nama: "dr. Jusuf Tedjo, Sp.PD", poli: "Spesialis Penyakit Dalam", jam: "13.00-16.00", status: "Hadir", tanggal: "", keterangan: "Poli Penyakit Dalam Lantai 2" },
  { nama: "dr. Ester Mewengkang, Sp.PD", poli: "Spesialis Penyakit Dalam", jam: "08.00-11.00", status: "Libur", tanggal: "", keterangan: "Sedang cuti" },
  { nama: "dr. Vitta Tjiptabudi, Sp.PD", poli: "Spesialis Penyakit Dalam", jam: "14.00-17.00", status: "Hadir", tanggal: "", keterangan: "Poli Penyakit Dalam Lantai 2" },
  { nama: "dr. Cerelia E.C. Sugeng, Sp.PD, KGH", poli: "Spesialis Penyakit Dalam", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Spesialis Ginjal Hipertensi" },
  { nama: "dr. Paul Wowiling, Sp.B", poli: "Spesialis Bedah Umum", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Ruang Operasi Lantai 3" },
  { nama: "dr. Willy Satria, Sp.B", poli: "Spesialis Bedah Umum", jam: "13.00-16.00", status: "Terlambat", tanggal: "", keterangan: "Estimasi datang 09.30" },
  { nama: "dr. Jelmy F. Thomas, Sp.B", poli: "Spesialis Bedah Umum", jam: "09.00-13.00", status: "Hadir", tanggal: "", keterangan: "Ruang Operasi Lantai 3" },
  { nama: "dr. William Poluan, Sp.OG", poli: "Spesialis Kebidanan & Kandungan", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Poli Kandungan Lantai 2" },
  { nama: "dr. Rene Masengi, Sp.OG", poli: "Spesialis Kebidanan & Kandungan", jam: "13.00-16.00", status: "Hadir", tanggal: "", keterangan: "Poli Kandungan Lantai 2" },
  { nama: "dr. Michael Runtulalo, Sp.OG", poli: "Spesialis Kebidanan & Kandungan", jam: "09.00-13.00", status: "Libur", tanggal: "", keterangan: "Sedang tugas luar" },
  { nama: "dr. Seyla Mangowal, Sp.OG", poli: "Spesialis Kebidanan & Kandungan", jam: "14.00-17.00", status: "Hadir", tanggal: "", keterangan: "Poli Kandungan Lantai 2" },
  { nama: "dr. Yanever Lam, Sp.A", poli: "Spesialis Anak", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Poli Anak Lantai 1" },
  { nama: "dr. Kristellina Tirtamulia, Sp.A", poli: "Spesialis Anak", jam: "13.00-16.00", status: "Hadir", tanggal: "", keterangan: "Poli Anak Lantai 1" },
  { nama: "dr. Friando G. Boneka, Sp.A", poli: "Spesialis Anak", jam: "09.00-13.00", status: "Hadir", tanggal: "", keterangan: "Poli Anak Lantai 1" },
  { nama: "dr. Paulina Wowiling, Sp.KFR", poli: "Spesialis Kedokteran Fisik dan Rehabilitasi Medik", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Poli Rehabilitasi Medik Lantai 1" },
  { nama: "dr. J.F Lisa Kepel, Sp.KFR", poli: "Spesialis Kedokteran Fisik dan Rehabilitasi Medik", jam: "13.00-16.00", status: "Hadir", tanggal: "", keterangan: "Poli Rehabilitasi Medik Lantai 1" },
  { nama: "dr. Theresia Runtuwene, Sp.S (K)", poli: "Spesialis Penyakit Saraf", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Poli Saraf Lantai 2" },
  { nama: "dr. Moudy Lumentah, Sp.S", poli: "Spesialis Penyakit Saraf", jam: "14.00-17.00", status: "Hadir", tanggal: "", keterangan: "Poli Saraf Lantai 2" },
  { nama: "dr. Jovanka N Manuhutu, Sp.B.S", poli: "Spesialis Bedah Saraf", jam: "09.00-13.00", status: "Libur", tanggal: "", keterangan: "Jadwal operasi" },
  { nama: "dr. Pricilia Chendra, Sp.Jp", poli: "Spesialis Jantung dan Pembuluh Darah", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Poli Jantung Lantai 2" },
  { nama: "dr. Victor G.X. Rooroh, Sp.JP", poli: "Spesialis Jantung dan Pembuluh Darah", jam: "13.00-16.00", status: "Hadir", tanggal: "", keterangan: "Poli Jantung Lantai 2" },
  { nama: "dr. Yamin Tongku, Sp.M", poli: "Spesialis Mata", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Poli Mata Lantai 1" },
  { nama: "dr. Denny Walandow, Sp.M", poli: "Spesialis Mata", jam: "14.00-17.00", status: "Hadir", tanggal: "", keterangan: "Poli Mata Lantai 1" },
  { nama: "dr. Rillya Manoppo, Sp.M", poli: "Spesialis Mata", jam: "09.00-13.00", status: "Terlambat", tanggal: "", keterangan: "Estimasi datang 10.00" },
  { nama: "dr. Enrico Mamuaja, Sp.KK", poli: "Spesialis Kulit & Kelamin", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Poli Kulit Lantai 1" },
  { nama: "dr. Rizki Najoan, Sp. T.H.T.K.L", poli: "Spesialis THT", jam: "09.00-13.00", status: "Hadir", tanggal: "", keterangan: "Poli THT Lantai 1" },
  { nama: "dr. Chandra Rigardo, Sp.Rad", poli: "Spesialis Radiologi", jam: "07.00-14.00", status: "Hadir", tanggal: "", keterangan: "Radiologi Lantai 1" },
  { nama: "drg. Yuliana, Sp.PM", poli: "Spesialis Gigi Penyakit Mulut", jam: "08.00-12.00", status: "Hadir", tanggal: "", keterangan: "Poli Gigi Lantai 1" },
  { nama: "dr. Frendy Wihono, Sp.U", poli: "Spesialis Urologi", jam: "08.00-12.00", status: "Libur", tanggal: "", keterangan: "Sedang konferensi" }
];

// Initialize jadwal from API only
let jadwal = [];

// Get current day of week in Indonesia format
function getTodayHari() {
  const daysOfWeek = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return daysOfWeek[new Date().getDay()];
}

async function initializeData() {
  try {
    console.log("Starting data initialization...");
    
    // Try API first
    let apiData = [];
    let apiAvailable = false;
    
    try {
      console.log("Attempting to load from API:", APP_CONFIG.api.baseUrl);
      const response = await API.getJadwal();
      apiData = response.data || [];
      apiAvailable = true;
      console.log("✅ API data loaded successfully:", apiData.length, "doctors");
    } catch (apiError) {
      console.warn('⚠️ API not available or returned error:', apiError.message);
      apiAvailable = false;
    }
    
    // Try localStorage as fallback
    const localData = localStorage.getItem('jadwalDokter');
    let localStorageData = [];
    
    if (localData) {
      try {
        localStorageData = JSON.parse(localData);
        console.log("✅ LocalStorage data found:", localStorageData.length, "doctors");
      } catch (e) {
        console.warn('⚠️ Failed to parse localStorage data:', e);
        localStorageData = [];
      }
    }
    
    // Prioritize API data, then fall back to localStorage, then default
    if (apiAvailable && apiData.length > 0) {
      jadwal = apiData;
      // Update localStorage with API data
      localStorage.setItem('jadwalDokter', JSON.stringify(jadwal));
    } else if (localStorageData.length > 0) {
      jadwal = localStorageData;
      console.log("Using localStorage data as fallback");
    } else {
      // Use default data
      jadwal = [...jadwalAwal];
      localStorage.setItem('jadwalDokter', JSON.stringify(jadwal));
      console.log("✅ Using default sample data");
    }
    
    // Ensure all items have IDs (for compatibility)
    jadwal = jadwal.map((item, index) => ({
      ...item,
      id: item.id || (index + 1),
      hari: item.hari || 'Senin'
    }));
    
    console.log("✅ Data initialization complete. Total doctors:", jadwal.length);
    
    // Trigger initial render
    if (typeof render === 'function') {
      render();
    }
    
  } catch (error) {
    console.error("❌ Failed to load data:", error);
    // Ultimate fallback - use default data
    jadwal = [...jadwalAwal];
    jadwal = jadwal.map((item, index) => ({
      ...item,
      id: item.id || (index + 1),
      hari: item.hari || 'Senin'
    }));
    localStorage.setItem('jadwalDokter', JSON.stringify(jadwal));
    
    console.log("✅ Using default sample data (error fallback)");
    
    // Trigger initial render
    if (typeof render === 'function') {
      render();
    }
  }
}

// Initialize data on page load
document.addEventListener('DOMContentLoaded', initializeData);

// Initialize empty arrays for notifications and logs
let notificationHistory = [];
let changeLog = [];

console.log("Data initialization complete - with fallback support");

function simpan() {
  // Save to localStorage as primary storage
  localStorage.setItem('jadwalDokter', JSON.stringify(jadwal));
  console.log("Data saved to localStorage:", jadwal.length, "doctors");
}

function addChangeLog(action, dokter, oldData = null, newData = null) {
  const log = {
    id: Date.now(),
    action: action, // 'create', 'update', 'delete'
    dokter: dokter.nama,
    oldData: oldData,
    newData: newData,
    timestamp: new Date().toLocaleString('id-ID')
  };
  
  changeLog.unshift(log);
  
  // Keep only last 100 changes
  if (changeLog.length > 100) {
    changeLog = changeLog.slice(0, 100);
  }
  
  console.log("Change logged:", log);
}

function addNotification(message, type = 'success', details = null) {
  const notif = {
    id: Date.now(),
    message: message,
    type: type,
    details: details,
    timestamp: new Date().toLocaleString('id-ID')
  };
  
  notificationHistory.unshift(notif);
  
  // Keep only last 50 notifications
  if (notificationHistory.length > 50) {
    notificationHistory = notificationHistory.slice(0, 50);
  }
  
  console.log("Notification added:", notif);
}

function getStatistics() {
  const stats = {
    total: jadwal.length,
    hadir: jadwal.filter(d => d.status === "Hadir").length,
    libur: jadwal.filter(d => d.status === "Libur").length,
    terlambat: jadwal.filter(d => d.status === "Terlambat").length
  };
  return stats;
}

function getSchedulesToday() {
  const today = new Date().toISOString().slice(0, 10);
  return jadwal.filter(d => {
    // Jika tanggal tidak diisi, anggap jadwal berlaku setiap hari
    if (!d.tanggal) return true;
    return d.tanggal === today;
  });
}

function isScheduleToday(schedule) {
  const today = new Date().toISOString().slice(0, 10);
  if (!schedule.tanggal) return true;
  return schedule.tanggal === today;
}

/* ===== Doctor details modal helper ===== */
function showDoctorDetails(index) {
  const d = jadwal[index];
  if (!d) return;

  // Build avatar URL (ui-avatars fallback)
  const avatar = d.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.nama)}&background=22c55e&color=fff&rounded=true&size=256`;

  // Find modal elements (may exist on admin or pasien pages)
  const modalEl = document.getElementById('doctorModal');
  if (!modalEl) {
    // Not present on page
    alert(`${d.nama}\n${d.poli}\n${d.jam}\nStatus: ${d.status}`);
    return;
  }

  modalEl.querySelector('.doctor-photo').src = avatar;
  modalEl.querySelector('.doctor-name').textContent = d.nama;
  modalEl.querySelector('.doctor-poli').textContent = d.poli || '-';
  modalEl.querySelector('.doctor-jam').textContent = d.jam || '-';
  modalEl.querySelector('.doctor-status').textContent = d.status || '-';
  modalEl.querySelector('.doctor-tanggal').textContent = d.tanggal || '—';
  modalEl.querySelector('.doctor-keterangan').textContent = d.keterangan || '-';

  // Show bootstrap modal if available
  try {
    const bsModal = new bootstrap.Modal(modalEl);
    bsModal.show();
  } catch (e) {
    // fallback alert
    console.error(e);
  }
}
