const list = document.getElementById("adminList");
let editIndex = -1;

// Track active day filter for admin table
let activeDayFilterAdmin = null;

// data.js handles initialization via initializeData()
console.log('Admin.js loading...');
console.log('Initial jadwal length:', jadwal.length);

// Track viewed notifications di admin
let viewedNotificationsAdmin = new Set();

// Initialize modals with null check
let editModal, notificationModal, changeLogModal;

// ===== MULTI-DEVICE SYNC MECHANISM =====

// Listen for data sync events
document.addEventListener('dataSync', (event) => {
    const { data, timestamp, source } = event.detail;
    
    // Update local jadwal with server data
    jadwal = data;
    
    // Re-render the table
    render();
    
    // Update statistics
    updateStatistics();
    
    console.log(`[Admin] Data synced from ${source} at ${new Date(timestamp).toLocaleTimeString()}`);
});

// Start auto-sync when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Start auto-sync for real-time updates
    if (typeof startAutoSync === 'function') {
        startAutoSync();
    }
    
    // Add manual sync button (optional)
    addSyncButton();
});

/**
 * Add manual sync button to admin interface
 */
function addSyncButton() {
    const header = document.querySelector('.card-header h4');
    if (header && !document.getElementById('syncButton')) {
        const syncButton = document.createElement('button');
        syncButton.id = 'syncButton';
        syncButton.className = 'btn btn-sm btn-outline-primary ms-2';
        syncButton.innerHTML = '<i class="bi bi-arrow-clockwise"></i> Sync';
        syncButton.title = 'Sync data dari server';
        syncButton.onclick = () => {
            if (typeof forceSync === 'function') {
                forceSync().then(() => {
                    showAlert('Data berhasil disinkronkan', 'success');
                }).catch(error => {
                    showAlert('Gagal sinkronkan data', 'danger');
                });
            }
        };
        
        header.appendChild(syncButton);
    }
}

function initializeModals() {
  try {
    if (document.getElementById("editModal")) {
      editModal = new bootstrap.Modal(document.getElementById("editModal"));
    }
    if (document.getElementById("notificationModal")) {
      notificationModal = new bootstrap.Modal(document.getElementById("notificationModal"));
    }
    if (document.getElementById("changeLogModal")) {
      changeLogModal = new bootstrap.Modal(document.getElementById("changeLogModal"));
    }
    console.log("Modals initialized successfully");
  } catch (e) {
    console.error("Error initializing modals:", e);
  }
}

// Initialize modals when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeModals);
} else {
  initializeModals();
}


// Initialize doctor and specialty dropdowns
function initializeDoctorDropdowns() {
  // Make sure data is loaded correctly
  if (typeof initializeData === 'function') {
    initializeData();
  }
  
  console.log('Initializing dropdowns. Total jadwal records:', jadwal.length);
  const doctors = [...new Set(jadwal.map(d => d.nama))].sort();
  const specialties = [...new Set(jadwal.map(d => d.poli))].sort();
  console.log('Found doctors:', doctors.length, doctors);
  console.log('Found specialties:', specialties.length, specialties);
  
  const namaInput = document.getElementById("nama");
  const poliInput = document.getElementById("poli");
  const doctorList = document.getElementById("doctorList");
  const poliList = document.getElementById("poliList");
  
  // Populate datalists instead of select options
  if (doctorList) {
    doctorList.innerHTML = '';
    doctors.forEach(doctor => {
      const option = document.createElement("option");
      option.value = doctor;
      doctorList.appendChild(option);
    });
    console.log('doctorList populated with', doctorList.children.length, 'options');
  }
  
  if (poliList) {
    poliList.innerHTML = '';
    specialties.forEach(specialty => {
      const option = document.createElement("option");
      option.value = specialty;
      poliList.appendChild(option);
    });
    console.log('poliList populated with', poliList.children.length, 'options');
  }

  // Custom suggestions containers (for click-to-open behavior)
  const namaSuggestions = document.getElementById('namaSuggestions');
  const poliSuggestions = document.getElementById('poliSuggestions');

  function populateSuggestions(container, items) {
    if (!container) return;
    container.innerHTML = '';
    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'suggestion-item px-3 py-2';
      div.textContent = item;
      div.addEventListener('mousedown', (e) => {
        e.preventDefault();
        // clicking selects value
        const input = container.id === 'namaSuggestions' ? namaInput : poliInput;
        input.value = item;
        // if nama selected, autofill poli
        if (container.id === 'namaSuggestions' && poliInput) {
          const doctorData = jadwal.find(d => d.nama === item);
          if (doctorData) poliInput.value = doctorData.poli || '';
        }
        container.classList.add('d-none');
      });
      container.appendChild(div);
    });
  }

  populateSuggestions(namaSuggestions, doctors);
  populateSuggestions(poliSuggestions, specialties);

  function filterSuggestions(container, query) {
    if (!container) return;
    const q = (query || '').toLowerCase();
    Array.from(container.children).forEach(child => {
      child.style.display = child.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  }
  
  // Set up auto-fill when doctor is selected
  if (namaInput) {
    namaInput.addEventListener("change", function() {
      const selectedDoctor = this.value;
      if (selectedDoctor) {
        const doctorData = jadwal.find(d => d.nama === selectedDoctor);
        if (doctorData && poliInput) {
          poliInput.value = doctorData.poli;
        }
      }
    });
    // Also trigger on input change (for real-time matching)
    namaInput.addEventListener("input", function() {
      const inputVal = this.value.toLowerCase();
      const doctorData = jadwal.find(d => d.nama.toLowerCase() === inputVal);
      if (doctorData && poliInput) {
        poliInput.value = doctorData.poli;
      }
      // show filtered suggestions
      if (namaSuggestions) {
        namaSuggestions.classList.remove('d-none');
        filterSuggestions(namaSuggestions, this.value);
      }
    });
    // also trigger suggestions on focus by re-dispatching input event
    namaInput.addEventListener('focus', function(){
      if (namaSuggestions) {
        namaSuggestions.classList.remove('d-none');
        filterSuggestions(namaSuggestions, this.value);
      }
    });
    namaInput.addEventListener('blur', function(){
      setTimeout(()=>{ if (namaSuggestions) namaSuggestions.classList.add('d-none'); }, 150);
    });
  }

  // poli input handlers
  if (poliInput) {
    poliInput.addEventListener('input', function(){
      if (poliSuggestions) {
        poliSuggestions.classList.remove('d-none');
        filterSuggestions(poliSuggestions, this.value);
      }
    });
    poliInput.addEventListener('focus', function(){
      if (poliSuggestions) {
        poliSuggestions.classList.remove('d-none');
        filterSuggestions(poliSuggestions, this.value);
      }
    });
    poliInput.addEventListener('blur', function(){
      setTimeout(()=>{ if (poliSuggestions) poliSuggestions.classList.add('d-none'); }, 150);
    });
  }
}

// Event Listeners
const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");

if (searchInput) searchInput.addEventListener("keyup", filter);
if (filterStatus) filterStatus.addEventListener("change", filter);

// Initialize dropdowns when page loads - with multiple trigger points
function setupDropdowns() {
  initializeDoctorDropdowns();
  // Set up event listener for when doctor name changes to auto-fill specialty
  const namaSelect = document.getElementById("nama");
  if (namaSelect) {
    namaSelect.addEventListener("change", function() {
      const selectedDoctor = this.value;
      if (selectedDoctor) {
        const doctorData = jadwal.find(d => d.nama === selectedDoctor);
        if (doctorData) {
          document.getElementById("poli").value = doctorData.poli;
        }
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupDropdowns);
} else {
  setupDropdowns();
}

// Also trigger after a short delay to ensure all data is loaded
setTimeout(setupDropdowns, 100);

function getStatistics() {
  const stats = {
    total: jadwal.length,
    hadir: 0,
    libur: 0,
    terlambat: 0
  };
  
  jadwal.forEach(dokter => {
    switch(dokter.status) {
      case 'Hadir':
        stats.hadir++;
        break;
      case 'Libur':
        stats.libur++;
        break;
      case 'Terlambat':
        stats.terlambat++;
        break;
    }
  });
  
  return stats;
}

function updateStatistics() {
  const stats = getStatistics();
  document.getElementById("statTotal").textContent = stats.total;
  document.getElementById("statHadir").textContent = stats.hadir;
  document.getElementById("statLibur").textContent = stats.libur;
  document.getElementById("statTerlambat").textContent = stats.terlambat;
  
  // Hitung unread notifications
  const unreadCount = notificationHistory.filter(notif => !viewedNotificationsAdmin.has(notif.id)).length;
  const notifBadge = document.getElementById("notifBadge");
  if (notifBadge) {
    if (unreadCount > 0) {
      notifBadge.textContent = unreadCount > 9 ? '9+' : unreadCount;
      notifBadge.style.display = '';
    } else {
      notifBadge.style.display = 'none';
    }
  }
  
  document.getElementById("changeLogBadge").textContent = changeLog.length;
}

function render() {
  if (jadwal.length === 0) {
    list.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-muted p-4">
          <i class="bi bi-inbox fs-1"></i>
          <p class="mt-2">Belum ada jadwal.</p>
        </td>
      </tr>
    `;
    updateStatistics();
    return;
  }

  // Group jadwal by hari
  const hari_order = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const hari_display = {
    'Senin': '📅 Senin',
    'Selasa': '📅 Selasa',
    'Rabu': '📅 Rabu',
    'Kamis': '📅 Kamis',
    'Jumat': '📅 Jumat',
    'Sabtu': '📅 Sabtu',
    'Minggu': '📅 Minggu'
  };
  
  const grouped = {};
  hari_order.forEach(h => grouped[h] = []);
  
  jadwal.forEach((d, i) => {
    const day = d.hari || 'Senin';
    if (!grouped[day]) grouped[day] = [];
    grouped[day].push({ data: d, index: i });
  });

  list.innerHTML = "";
  let rowNum = 1;
  
  hari_order.forEach(hari => {
    const hariDokters = grouped[hari];
    if (hariDokters.length === 0) return;
    
    // Skip this day if a specific day filter is active and this isn't it
    if (activeDayFilterAdmin && activeDayFilterAdmin !== hari) {
      return;
    }
    
    // Add header row for hari
    const hariRowspan = hariDokters.length;
    const headerBg = hari === 'Rabu' ? 'bg-info text-white' : 'bg-light';
    
    list.innerHTML += `
      <tr class="${headerBg}">
        <td colspan="7" class="fw-bold py-2">
          <i class="bi bi-calendar3"></i> ${hari_display[hari]} (${hariDokters.length} dokter)
        </td>
      </tr>
    `;
    
    hariDokters.forEach((item, idx) => {
      const d = item.data;
      const i = item.index;
      const statusClass = getStatusClass(d.status);
      
      list.innerHTML += `
        <tr>
          <td>${rowNum}</td>
          <td class="fw-bold text-primary">${hari}</td>
          <td>
            <a href="#" onclick="showDoctorDetails(${i});return false;" class="text-decoration-none">
              <strong>${escapeHtml(d.nama)}</strong>
            </a>
          </td>
          <td><small class="text-muted">${escapeHtml(d.poli)}</small></td>
          <td><i class="bi bi-clock"></i> ${d.jam}</td>
          <td><span class="badge ${statusClass}">${d.status}</span></td>
          <td class="text-center">
            <button class="btn btn-sm btn-warning" onclick="openEdit(${i})" title="Edit">
              <i class="bi bi-pencil-fill"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="hapusJadwal(${i})" title="Hapus">
              <i class="bi bi-trash-fill"></i>
            </button>
          </td>
        </tr>
      `;
      rowNum++;
    });
    
    // Add separator
    list.innerHTML += `<tr class="border-bottom-2"></tr>`;
  });
  
  updateStatistics();
}

function getStatusClass(status) {
  const classes = {
    "Hadir": "bg-success",
    "Libur": "bg-danger",
    "Terlambat": "bg-warning text-dark",
    "Reguler": "bg-info"
  };
  return classes[status] || "bg-secondary";
}

function escapeHtml(unsafe) {
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = () => reject(new Error('File read error'));
    fr.readAsDataURL(file);
  });
}

async function tambahJadwal(event) {
  event.preventDefault();
  console.log("Form submitted");
  
  const nama = document.getElementById("nama").value.trim();
  const poli = document.getElementById("poli").value.trim();
  const hari = document.getElementById("hari").value;
  const jam = document.getElementById("jam").value.trim();
  const statusField = document.getElementById("statusField").value;
  const keterangan = document.getElementById("keterangan")?.value.trim() || '';
  const photoFile = document.getElementById('photo')?.files[0];

  console.log("Data:", { nama, poli, hari, jam, statusField, keterangan });

  if (!nama || !poli || !hari || !jam || !statusField) {
    showAlert("Semua kolom harus diisi.", "warning");
    return;
  }

  // Determine actual status based on day and user selection
  let actualStatus = statusField;

  const newData = { nama, poli, hari, jam, status: actualStatus, keterangan };
  if (photoFile) {
    try {
      newData.photo = await readFileAsDataURL(photoFile);
    } catch (e) {
      console.error('Gagal membaca file foto', e);
    }
  }

  try {
    // Add via API
    const response = await API.addJadwal(newData);
    
    if (response.success) {
      // Add to local array with server ID
      newData.id = response.id;
      jadwal.push(newData);
      
      // Save to localStorage as backup
      Storage.saveJadwal(jadwal);
      
      // Log perubahan
      addChangeLog('create', newData, null, newData);
      addNotification(`✨ Jadwal baru: <strong>${escapeHtml(newData.nama)}</strong> (${escapeHtml(newData.status)})`, "success");
      
      // Trigger sync event for other devices
      const syncEvent = new CustomEvent('dataSync', {
        detail: {
          data: jadwal,
          timestamp: Date.now(),
          source: 'admin-add'
        }
      });
      document.dispatchEvent(syncEvent);
      
      // Show success notification
      showAlert(`✅ ${escapeHtml(newData.nama)} berhasil ditambahkan!`, "success");
      
      render();
      
      // Reset form fields
      const form = document.querySelector("form");
      if (form) {
        form.reset();
      }
      
    } else {
      throw new Error(response.error || 'Failed to add jadwal');
    }
  } catch (error) {
    console.error('Failed to add jadwal:', error);
    
    // Fallback: Try to save to localStorage
    try {
      const newData_withId = { ...newData, id: jadwal.length + 1 };
      jadwal.push(newData_withId);
      Storage.saveJadwal(jadwal);
      showAlert(`✅ Jadwal disimpan (Offline Mode - LocalStorage)`, "info");
      render();
    } catch (fallbackError) {
      showAlert('Gagal menambah jadwal: ' + error.message, 'danger');
    }
  }
}


function openEdit(index) {
  if (!editModal) {
    console.error("editModal not initialized");
    alert("Modal tidak tersedia");
    return;
  }
  
  editIndex = index;
  const d = jadwal[index];
  
  document.getElementById("editIndex").value = index;
  document.getElementById("editNama").value = d.nama;
  document.getElementById("editPoli").value = d.poli;
  document.getElementById("editHari").value = d.hari || 'Senin';
  document.getElementById("editJam").value = d.jam;
  document.getElementById("editStatus").value = d.status || 'Reguler';
  document.getElementById("editKeterangan").value = d.keterangan || '';
  
  // show existing photo in preview if present
  const editPreview = document.getElementById('editPhotoPreview');
  if (editPreview) {
    if (d.photo) {
      editPreview.src = d.photo;
      editPreview.style.display = 'inline-block';
    } else {
      editPreview.src = '';
      editPreview.style.display = 'none';
    }
  }

  editModal.show();
}

async function simpanEdit() {
  const index = parseInt(document.getElementById("editIndex").value);
  const oldData = jadwal[index];
  
  // Collect form data
  const newData = {
    nama: document.getElementById("editNama").value,
    poli: document.getElementById("editPoli").value,
    hari: document.getElementById("editHari").value,
    jam: document.getElementById("editJam").value,
    status: document.getElementById("editStatus").value,
    keterangan: document.getElementById("editKeterangan").value
  };
  
  // Preserve ID from old data
  if (oldData.id) {
    newData.id = oldData.id;
  }
  
  // Handle photo update
  const photoFile = document.getElementById('editPhoto')?.files[0];
  if (photoFile) {
    try {
      newData.photo = await readFileAsDataURL(photoFile);
    } catch (e) {
      console.error('Gagal membaca file foto', e);
    }
  } else {
    // Keep existing photo if no new photo selected
    newData.photo = oldData.photo;
  }
  
  try {
    // Use ID from data if available, otherwise use index as fallback
    const idToUse = oldData.id || (index + 1);
    const response = await API.updateJadwal(idToUse, newData);
    
    if (response.success) {
      // Update local array
      newData.id = newData.id || idToUse; // Preserve ID
      jadwal[index] = newData;
      
      // Save to localStorage as backup
      Storage.saveJadwal(jadwal);
      
      // Log perubahan
      addChangeLog('update', newData, oldData, newData);
      addNotification(`✏️ Jadwal diubah: <strong>${escapeHtml(newData.nama)}</strong>`, "warning");
      
      // Trigger sync event for other devices
      const syncEvent = new CustomEvent('dataSync', {
        detail: { data: jadwal, timestamp: Date.now(), source: 'admin-update' }
      });
      document.dispatchEvent(syncEvent);
      
      // Close modal and show success
      editModal.hide();
      showAlert("Jadwal berhasil diperbarui", "success");
      render();
    } else {
      throw new Error(response.error || 'Failed to update');
    }
  } catch (error) {
    console.error('Failed to update jadwal:', error);
    
    // Fallback: Try to update localStorage
    try {
      jadwal[index] = newData;
      Storage.saveJadwal(jadwal);
      showAlert("✅ Jadwal diperbarui (Offline Mode - LocalStorage)", "info");
      editModal.hide();
      render();
    } catch (fallbackError) {
      showAlert("Gagal memperbarui jadwal: " + error.message, "danger");
    }
  }
}

async function hapusJadwal(index) {
  if (confirm(`Anda yakin ingin menghapus jadwal untuk ${jadwal[index].nama}?`)) {
    const dokter = jadwal[index];
    const namaDokter = dokter.nama;
    
    try {
      // Use ID from data if available, otherwise use index as fallback
      const idToUse = dokter.id || (index + 1);
      const response = await API.deleteJadwal(idToUse);
      
      if (response.success) {
        // Remove from local array
        jadwal.splice(index, 1);
        
        // Save to localStorage as backup
        Storage.saveJadwal(jadwal);
        
        // Log perubahan
        addChangeLog('delete', dokter, dokter, null);
        addNotification(`🗑️ Jadwal dihapus: <strong>${escapeHtml(namaDokter)}</strong>`, "danger");
        
        // Trigger sync event for other devices
        const syncEvent = new CustomEvent('dataSync', {
          detail: { data: jadwal, timestamp: Date.now(), source: 'admin-delete' }
        });
        document.dispatchEvent(syncEvent);
        
        // Re-render and show success
        render();
        showAlert(`Jadwal untuk ${escapeHtml(namaDokter)} telah dihapus.`, "success");
      } else {
        throw new Error(response.error || 'Failed to delete');
      }
    } catch (error) {
      console.error('Failed to delete jadwal:', error);
      
      // Fallback: Try to delete from localStorage
      try {
        jadwal.splice(index, 1);
        Storage.saveJadwal(jadwal);
        showAlert(`Jadwal untuk ${escapeHtml(namaDokter)} dihapus (Offline Mode)`, "info");
        render();
      } catch (fallbackError) {
        showAlert("Gagal menghapus jadwal: " + error.message, "danger");
      }
    }
  }
}

function hapusSemua() {
  if (confirm("PERINGATAN: Anda akan menghapus semua data jadwal. Aksi ini tidak dapat dibatalkan. Lanjutkan?")) {
    jadwal = [];
    simpan();
    render();
    showAlert("Semua jadwal telah dihapus.", "danger");
  }
}

function filter() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    const statusFilter = document.getElementById("filterStatus").value;
    
    // The `list` variable is already defined, so we just need to use it.
    const rows = list.getElementsByTagName("tr");

    for (let row of rows) {
        // Ensure that we only check table rows that contain data.
        if (row.getElementsByTagName("td").length > 0) {
            const nama = row.cells[1].textContent.toLowerCase();
            const poli = row.cells[2].textContent.toLowerCase();
            const status = row.cells[4].textContent.toLowerCase();

            const searchMatch = nama.includes(search) || poli.includes(search);
            const statusMatch = !statusFilter || status.includes(statusFilter.toLowerCase());

            if (searchMatch && statusMatch) {
                row.style.display = "";
            } else {
                row.style.display = "none";
            }
        }
    }
}


function resetFilter() {
  document.getElementById("searchInput").value = "";
  document.getElementById("filterStatus").value = "";
  // Reset day filter
  document.getElementById("adminDayAll").checked = true;
  activeDayFilterAdmin = null;
  render();
  filterAdminTable();
}

function exportData() {
  if (jadwal.length === 0) {
    showAlert("Tidak ada data untuk diekspor.", "info");
    return;
  }

  let csv = "No,Nama Dokter,Poli,Jam Praktik,Tanggal,Status\n";
  jadwal.forEach((d, i) => {
    csv += `${i+1},"${d.nama}","${d.poli}","${d.jam}","${d.tanggal}","${d.status}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `JadwalDokter_${new Date().toISOString().slice(0,10)}.csv`;
  link.click();
  showAlert("Data berhasil diekspor ke CSV.", "success");
}

function markNotificationAsViewedAdmin(notifId) {
  viewedNotificationsAdmin.add(notifId);
  saveViewedNotificationsAdmin();
}

function saveViewedNotificationsAdmin() {
  try {
    // Viewed notifications stored in database via API
    console.log("[Admin] Viewed notifications tracked in database");
  } catch (e) {
    console.error("[Admin] Error tracking viewed notifications:", e);
  }
}

function openNotificationHistory() {
  if (!notificationModal) {
    console.error("notificationModal not initialized");
    alert("Modal tidak tersedia");
    return;
  }
  
  // Mark all notifications as viewed when opening history
  notificationHistory.forEach(notif => {
    if (notif.id && !viewedNotificationsAdmin.has(notif.id)) {
      markNotificationAsViewedAdmin(notif.id);
    }
  });
  
  const notifList = document.getElementById("notificationList");
  
  if (notificationHistory.length === 0) {
    notifList.innerHTML = `<p class="text-center text-muted">Tidak ada riwayat.</p>`;
  } else {
    notifList.innerHTML = notificationHistory.map(notif => {
      const badgeColor = {
          success: 'bg-success',
          warning: 'bg-warning text-dark',
          danger: 'bg-danger',
      }[notif.type] || 'bg-info';

      return `
        <div class="list-group-item list-group-item-action">
            <div class="d-flex w-100 justify-content-between">
                <h6 class="mb-1"><span class="badge ${badgeColor}">${notif.type}</span></h6>
                <small>${notif.timestamp}</small>
            </div>
            <p class="mb-1">${notif.message}</p>
        </div>
      `;
    }).join('');
  }
  
  // Update statistics to reflect the marked notifications
  updateStatistics();
  
  notificationModal.show();
}

function clearNotificationHistory() {
  if (confirm("Hapus semua riwayat notifikasi?")) {
    // Clear via API
    API.clearNotifications().then(() => {
      updateStatistics();
      openNotificationHistory(); // Refresh modal view
    }).catch(error => {
      console.error('Failed to clear notifications:', error);
      alert('Gagal menghapus notifikasi. Silakan coba lagi.');
    });
  }
}

function resetDatabase() {
  if (confirm("⚠️ PERINGATAN: Ini akan menghapus SEMUA data jadwal dokter dari database. Lanjutkan?")) {
    // Get all jadwal and delete them one by one
    loadJadwalFromAPI().then(allJadwal => {
      if (allJadwal.length === 0) {
        alert('Database sudah kosong.');
        return;
      }
      
      // Delete all jadwal
      Promise.all(allJadwal.map(jadwal => API.deleteJadwal(jadwal.id)))
        .then(() => {
          // Clear local array
          jadwal = [];
          
          // Re-render to show empty state
          render();
          updateStatistics();
          
          alert('Database berhasil direset. Semua data telah dihapus.');
        })
        .catch(error => {
          console.error('Failed to reset database:', error);
          alert('Gagal mereset database. Silakan coba lagi.');
        });
    }).catch(error => {
      console.error('Failed to load jadwal for reset:', error);
      alert('Gagal memuat data. Silakan coba lagi.');
    });
  }
}

function logout() {
  if (confirm("Apakah Anda yakin ingin keluar?")) {
    sessionStorage.removeItem("userRole");
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("userInfo");
    window.location.href = "index.html";
  }
}

function showDoctorDetails(index) {
  const dokter = jadwal[index];
  if (!dokter) {
    console.error("Doctor not found at index:", index);
    return;
  }

  // Populate modal with doctor details
  document.querySelector('.doctor-name').textContent = dokter.nama;
  document.querySelector('.doctor-poli').textContent = dokter.poli;
  document.querySelector('.doctor-jam').textContent = dokter.jam;
  document.querySelector('.doctor-status').textContent = dokter.status;
  document.querySelector('.doctor-keterangan').textContent = dokter.keterangan || 'Tidak ada keterangan';
  document.querySelector('.doctor-tanggal').textContent = dokter.tanggal || 'Tidak ada tanggal';
  
  // Set photo
  const photoElement = document.querySelector('.doctor-photo');
  if (dokter.photo) {
    photoElement.src = dokter.photo;
  } else {
    photoElement.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(dokter.nama)}&background=0D6EFD&color=fff&size=128`;
  }
  
  // Show modal
  const doctorModal = new bootstrap.Modal(document.getElementById('doctorModal'));
  doctorModal.show();
}

function showAlert(message, type = 'success') {
  const alertContainer = document.getElementById("alertContainer");
  const alert = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
  alertContainer.innerHTML = alert;
}

function openChangeLog() {
  if (!changeLogModal) {
    console.error("changeLogModal not initialized");
    alert("Modal tidak tersedia");
    return;
  }
  
  const changeLogList = document.getElementById("changeLogList");
  
  if (changeLog.length === 0) {
    changeLogList.innerHTML = `<p class="text-center text-muted">Tidak ada riwayat perubahan.</p>`;
  } else {
    changeLogList.innerHTML = changeLog.map(log => {
      const actionBadge = {
        'create': '<span class="badge bg-success">Buat</span>',
        'update': '<span class="badge bg-warning text-dark">Ubah</span>',
        'delete': '<span class="badge bg-danger">Hapus</span>'
      }[log.action] || '<span class="badge bg-secondary">Info</span>';
      
      let details = '';
      if (log.action === 'update') {
        details = '<strong>Perubahan:</strong><ul class="mb-0 small" style="margin-top: 0.5rem;">';
        if (log.oldData?.status !== log.newData?.status) {
          details += `<li>Status: <code>${log.oldData?.status}</code> → <code>${log.newData?.status}</code></li>`;
        }
        if (log.oldData?.jam !== log.newData?.jam) {
          details += `<li>Jam: <code>${log.oldData?.jam}</code> → <code>${log.newData?.jam}</code></li>`;
        }
        if (log.oldData?.poli !== log.newData?.poli) {
          details += `<li>Poli: <code>${log.oldData?.poli}</code> → <code>${log.newData?.poli}</code></li>`;
        }
        details += '</ul>';
      }
      
      return `
        <div class="card mb-3" style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05);">
          <div class="card-body" style="padding: 1rem;">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <div>
                <h6 class="mb-1">${actionBadge} <strong>${log.dokter}</strong></h6>
                <small class="text-muted">${log.timestamp}</small>
              </div>
            </div>
            ${details}
          </div>
        </div>
      `;
    }).join('');
  }
  
  changeLogModal.show();
}

function clearChangeLog() {
  if (confirm("Hapus semua riwayat perubahan?")) {
    // Change log stored in database, clear via API
    API.clearNotifications().then(() => {
      updateStatistics();
      openChangeLog(); // Refresh modal
    }).catch(error => {
      console.error('Failed to clear change log:', error);
      alert('Gagal menghapus riwayat perubahan. Silakan coba lagi.');
    });
  }
}

// Preview handlers for photo inputs
const photoInput = document.getElementById('photo');
if (photoInput) {
  photoInput.addEventListener('change', async (e) => {
    const f = e.target.files[0];
    const preview = document.getElementById('photoPreview');
    if (f) {
      try {
        const data = await readFileAsDataURL(f);
        if (preview) { preview.src = data; preview.style.display = 'inline-block'; }
      } catch (err) {
        console.error('Preview error', err);
      }
    } else if (preview) {
      preview.src = '';
      preview.style.display = 'none';
    }
  });
}

const editPhotoInput = document.getElementById('editPhoto');
if (editPhotoInput) {
  editPhotoInput.addEventListener('change', async (e) => {
    const f = e.target.files[0];
    const preview = document.getElementById('editPhotoPreview');
    if (f) {
      try {
        const data = await readFileAsDataURL(f);
        if (preview) { preview.src = data; preview.style.display = 'inline-block'; }
      } catch (err) {
        console.error('Preview error', err);
      }
    } else if (preview) {
      preview.src = '';
      preview.style.display = 'none';
    }
  });
}

// Listen for storage changes from other tabs/pages
window.addEventListener('storage', function(event) {
  console.log("[Admin] Storage event detected:", event.key);
  
  if (event.key === 'notificationHistory') {
    // Reload notifications from storage
    const stored = localStorage.getItem('notificationHistory');
    if (stored) {
      const parsed = JSON.parse(stored);
      notificationHistory = parsed;
    }
    updateStatistics();
    console.log("[Admin] Notifications updated from storage");
  }
  
  if (event.key === 'viewedNotificationsAdmin') {
    // Reload viewed notifications from storage
    const stored = localStorage.getItem('viewedNotificationsAdmin');
    if (stored) {
      viewedNotificationsAdmin = new Set(JSON.parse(stored));
    }
    updateStatistics();
    console.log("[Admin] Viewed notifications updated from storage");
  }
});



// Setup day filter buttons for admin table
const adminDayFilterButtons = document.querySelectorAll('input[name="adminDayFilter"]');
if (adminDayFilterButtons.length > 0) {
  adminDayFilterButtons.forEach(btn => {
    btn.addEventListener('change', function() {
      activeDayFilterAdmin = this.value || null;
      console.log('Admin day filter changed to:', activeDayFilterAdmin);
      filterAdminTable();
    });
  });
  console.log("Admin day filter buttons initialized");
} else {
  console.warn("Admin day filter buttons not found");
}

// Function to filter admin table based on selected day
function filterAdminTable() {
  const rows = document.querySelectorAll('#adminList tr');
  let visibleCount = 0;
  let lastVisibleDay = null;
  
  rows.forEach(row => {
    if (activeDayFilterAdmin) {
      // Check if it's a day header row (colspan="7")
      const headerCell = row.querySelector('td[colspan="7"]');
      if (headerCell) {
        // This is a day header
        const headerText = headerCell.textContent;
        if (headerText.includes(activeDayFilterAdmin)) {
          row.style.display = '';
          lastVisibleDay = activeDayFilterAdmin;
          visibleCount++;
        } else {
          row.style.display = 'none';
        }
      } else {
        // This is a data row - check the day column (2nd column)
        const dayCell = row.querySelector('td:nth-child(2)');
        if (dayCell && dayCell.textContent.trim() === activeDayFilterAdmin) {
          row.style.display = '';
          visibleCount++;
        } else {
          row.style.display = 'none';
        }
      }
    } else {
      // Show all rows
      row.style.display = '';
      visibleCount++;
    }
  });
  
  console.log(`Filtered admin table: ${visibleCount} rows visible for day: ${activeDayFilterAdmin || 'All'}`);
}

// Re-initialize dropdowns with slight delay to ensure everything is loaded
setTimeout(() => {
  console.log('Delayed dropdown initialization...');
  setupDropdowns();
}, 200);

// Listen for storage changes from other pages (e.g., pasien.html)
window.addEventListener('storage', function(e) {
  if (e.key === 'jadwalDokter') {
    console.log('Storage updated from another page, refreshing admin data...');
    jadwal = JSON.parse(e.newValue || '[]');
    render();
    updateStatistics();
    setupDropdowns();
    // Show subtle notification
    const msg = document.createElement('div');
    msg.className = 'alert alert-info alert-dismissible fade show';
    msg.style.position = 'fixed';
    msg.style.top = '20px';
    msg.style.right = '20px';
    msg.style.zIndex = '9999';
    msg.style.width = '300px';
    msg.innerHTML = '✓ Data diperbarui dari halaman lain<button type="button" class="btn-close" data-bs-dismiss="alert"></button>';
    document.body.appendChild(msg);
    setTimeout(() => msg.remove(), 3000);
  }
  if (e.key === 'changeLog') {
    console.log('Change log updated from pasien page...');
    changeLog = JSON.parse(e.newValue || '[]');
    updateStatistics();
  }
});
