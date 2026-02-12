// Definisi container untuk menampilkan jadwal dokter
const container = document.getElementById("jadwal");

console.log("=== PASIEN PAGE LOADING ===");
console.log("Container element found:", container);
console.log("Total jadwal items:", jadwal.length);
console.log("Kamis doctors:", jadwal.filter(d => d.hari === "Kamis"));
console.log("All hari values:", [...new Set(jadwal.map(d => d.hari))]);

// Verify container exists
if (!container) {
  console.error("ERROR: Container with id 'jadwal' not found in DOM!");
}

// Track notifikasi yang sudah ditampilkan dan sudah dilihat
let displayedNotifications = new Set();
let viewedNotifications = new Set();

// Active status filter for pasien page (null = show all)
let activeStatusFilter = null;

// Active day filter for pasien page (null = show all)
let activeDayFilter = null;

// Set default to today's day
const daysOfWeek = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const todayIndex = new Date().getDay();
const todayDay = daysOfWeek[todayIndex];
activeDayFilter = todayDay;

// ===== MULTI-DEVICE SYNC MECHANISM =====

// Listen for data sync events
document.addEventListener('dataSync', (event) => {
    const { data, timestamp, source } = event.detail;
    
    // Update local jadwal with server data
    jadwal = data;
    
    // Re-render the cards
    render();
    
    // Update statistics
    updateStats();
    
    console.log(`[Pasien] Data synced from ${source} at ${new Date(timestamp).toLocaleTimeString()}`);
});

// Start auto-sync when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Start auto-sync for real-time updates
    if (typeof startAutoSync === 'function') {
        startAutoSync();
    }
    
    // Add manual sync button
    addSyncButton();
});

/**
 * Add manual sync button to pasien interface
 */
function addSyncButton() {
    const header = document.querySelector('h1');
    if (header && !document.getElementById('syncButton')) {
        const syncButton = document.createElement('button');
        syncButton.id = 'syncButton';
        syncButton.className = 'btn btn-sm btn-outline-primary ms-2';
        syncButton.innerHTML = '<i class="bi bi-arrow-clockwise"></i> Sync';
        syncButton.title = 'Sync data dari server';
        syncButton.onclick = () => {
            if (typeof forceSync === 'function') {
                forceSync().then(() => {
                    alert('Data berhasil disinkronkan');
                }).catch(error => {
                    alert('Gagal sinkronkan data');
                });
            }
        };
        
        header.appendChild(syncButton);
    }
}

function saveViewedNotifications() {
  // Viewed notifications tracked in database via API
  console.log("[Pasien] Viewed notifications tracked in database");
}

function markNotificationAsViewed(notifId) {
  viewedNotifications.add(notifId);
  saveViewedNotifications();
  console.log("Notifikasi marked as viewed:", notifId);
}

function debounce(func, delay) {
  let timeout;
  return function(...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), delay);
  };
}

const searchInput = document.getElementById("searchPasien");
if (searchInput) {
  const debouncedFilter = debounce(filterPasien, 300);
  searchInput.addEventListener("keyup", debouncedFilter);
} else {
  console.warn("searchPasien input not found");
}

// Day filter removed - patients only see today's schedule
console.log('Day filter removed - patients only see today\'s schedule');

// Tampilkan notifikasi perubahan saat halaman dimuat
function showChangeNotifications() {
  if (changeLog.length === 0) return;

  const recentChanges = changeLog.slice(0, 5); // Ambil 5 perubahan terakhir

  recentChanges.forEach(log => {
    // Buat unique ID untuk notifikasi
    const notifId = `${log.action}-${log.dokter}-${log.timestamp}`;
    
    // Skip jika sudah dilihat (persistent)
    if (viewedNotifications.has(notifId)) {
      console.log("Notifikasi sudah dilihat sebelumnya, skip:", notifId);
      return;
    }
    
    // Skip jika sudah ditampilkan di session ini
    if (displayedNotifications.has(notifId)) {
      console.log("Notifikasi sudah ditampilkan di session ini, skip:", notifId);
      return;
    }
    
    let message = '';
    let statusForIcon = 'Hadir';
    
    if (log.action === 'create') {
      // Jadwal baru ditambahkan
      message = `<strong>✨ Jadwal Baru:</strong> <strong>${log.dokter}</strong> ditambahkan (${log.newData?.status})`;
      statusForIcon = log.newData?.status || 'Hadir';
    } else if (log.action === 'update' && log.newData?.status) {
      // Status berubah
      message = `<strong>${log.dokter}</strong> - Status berubah menjadi <strong>${log.newData.status}</strong>`;
      statusForIcon = log.newData.status;
    } else if (log.action === 'delete') {
      // Jadwal dihapus
      message = `<strong>🗑️ Jadwal Dihapus:</strong> <strong>${log.dokter}</strong>`;
      statusForIcon = 'Libur'; // Gunakan warna merah untuk delete
    }
    
    if (message) {
      const timestamp = log.timestamp;
      
      // Mark as displayed
      displayedNotifications.add(notifId);
      // Juga mark sebagai viewed
      markNotificationAsViewed(notifId);
      console.log("Menampilkan notifikasi:", message);
      
      // Show temporary notification
      showNotification(message, timestamp, statusForIcon);
      
      // Add to persistent notification list
      addNotificationToList(message, timestamp, statusForIcon, notifId);
    }
  });

  updateNotificationBadge();
}

function showNotification(message, timestamp, statusForIcon = 'Hadir') {
  const notificationContainer = document.getElementById("notificationContainer");
  if (!notificationContainer) return;

  const styleMap = {
    'Hadir': { icon: '✅', alertClass: 'alert-success' },
    'Libur': { icon: '❌', alertClass: 'alert-danger' },
    'Terlambat': { icon: '⏰', alertClass: 'alert-warning' }
  };
  
  const { icon, alertClass } = styleMap[statusForIcon] || { icon: '📝', alertClass: 'alert-info' };

  const alert = document.createElement('div');
  alert.className = `alert ${alertClass} alert-dismissible fade show d-flex align-items-center`;
  alert.innerHTML = `
    <span style="font-size: 1.2rem; margin-right: 0.75rem;">${icon}</span>
    <div style="flex-grow: 1;">
      ${message}
      <br><small class="text-muted">${timestamp}</small>
    </div>
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;
  
  notificationContainer.appendChild(alert);

  // Automatically remove the notification after 1 minute (60000 ms)
  setTimeout(() => {
    alert.classList.remove('show');
    setTimeout(() => alert.remove(), 150); 
  }, 60000);
}

function addNotificationToList(message, timestamp, statusForIcon = 'Hadir', notifId = null) {
  const notificationList = document.getElementById("notificationList");
  if (!notificationList) return;

  const styleMap = {
    'Hadir': 'text-success',
    'Libur': 'text-danger',
    'Terlambat': 'text-warning'
  };
  const textClass = styleMap[statusForIcon] || 'text-muted';

  const listItem = document.createElement('li');
  listItem.innerHTML = `
    <a class="dropdown-item" href="#">
      <div class="d-flex w-100 justify-content-between">
        <div class="mb-1 ${textClass}">${message}</div>
        <button type="button" class="btn-close" aria-label="Close" onclick="this.closest('li').remove(); updateNotificationBadge(); event.stopPropagation();"></button>
      </div>
      <small class="text-muted">${timestamp}</small>
    </a>
  `;
  
  notificationList.prepend(listItem);
}

function updateNotificationBadge() {
  const notificationList = document.getElementById("notificationList");
  const badge = document.getElementById("notificationBadge");
  if (!notificationList || !badge) return;
  
  // Count only items in the list that are currently visible
  const count = notificationList.children.length;
  
  if (count > 0) {
    badge.textContent = count > 9 ? '9+' : count;
    badge.style.display = '';
    console.log("[Pasien] Badge updated with count:", count);
  } else {
    badge.style.display = 'none';
    console.log("[Pasien] Badge hidden - no notifications");
  }
}

// Tambah event listener untuk mark notifications as viewed saat dropdown dibuka
document.addEventListener('DOMContentLoaded', function() {
  const notificationDropdown = document.getElementById("notificationDropdown");
  if (notificationDropdown) {
    notificationDropdown.addEventListener('click', function() {
      setTimeout(() => {
        updateNotificationBadge();
      }, 100);
    });
  }
});

function render() {
  console.log("render() called, jadwal length:", jadwal.length);
  
  if (!container) {
    console.error("Container not available for rendering");
    return;
  }
  
  if (jadwal.length === 0) {
    console.log("No schedules available");
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="bi bi-inbox fs-1 text-muted"></i>
        <p class="mt-3 text-muted">Belum ada jadwal dokter yang tersedia.</p>
      </div>
    `;
    updateStats();
    return;
  }

  console.log("Rendering schedules:", jadwal);
  container.innerHTML = ""; // Clear existing content

  // First group by day if day filter is active
  let dataToRender = jadwal;
  let groupedByDay = null;
  
  if (activeDayFilter) {
    // Filter by selected day
    dataToRender = jadwal.filter(d => d.hari === activeDayFilter);
    console.log(`Filtered to ${activeDayFilter}: ${dataToRender.length} doctors`);
  }

  const groupedByStatus = dataToRender.reduce((acc, d) => {
    const status = d.status || 'Tidak Diketahui';
    if (!acc[status]) {
      acc[status] = [];
    }
    acc[status].push(d);
    return acc;
  }, {});

  // Determine which statuses to render based on active filter
  const allStatuses = ['Hadir', 'Terlambat', 'Libur'];
  const statusOrder = activeStatusFilter ? [activeStatusFilter] : allStatuses;

  statusOrder.forEach(status => {
    const doctors = groupedByStatus[status];
    if (doctors && doctors.length > 0) {
      // Add a section header with an ID that matches the anchor links
      const sectionHeader = `
        <div class="col-12 mt-4">
          <h2 class="status-heading" id="${status.toLowerCase()}">${status}</h2>
          <hr>
        </div>
      `;
      container.insertAdjacentHTML('beforeend', sectionHeader);

      doctors.forEach(d => {
        const i = jadwal.indexOf(d); // get original index for modal
        const statusClass = getStatusClass(d.status);
        const statusIcon = getStatusIcon(d.status);
        const isToday = isScheduleToday(d);
        const todayClass = isToday ? 'jadwal-today-highlight' : '';
        const todayBadge = isToday ? '<span class="badge bg-cyan-glow animate-pulse">Hari Ini</span>' : '';
        const avatar = d.photo ? d.photo : `https://ui-avatars.com/api/?name=${encodeURIComponent(d.nama)}&background=0D6EFD&color=fff&size=128`;

        const statusCardClassMap = {
          'Hadir': {card: 'card-status-hadir', badge: 'bg-success text-white'},
          'Libur': {card: 'card-status-libur', badge: 'bg-danger text-white'},
          'Terlambat': {card: 'card-status-terlambat', badge: 'bg-warning text-dark'},
          'Reguler': {card: '', badge: 'bg-info text-white'}
        };
        const statusMeta = statusCardClassMap[d.status] || {card: '', badge: 'bg-secondary text-white'};

        const shortKeterangan = (text, len=120) => {
          if (!text) return '';
          return text.length > len ? text.slice(0,len).trim() + '…' : text;
        };

        const card = `
          <div class="col-md-6 col-lg-4 jadwal-card ${todayClass} ${statusMeta.card}" data-nama="${d.nama.toLowerCase()}" data-poli="${d.poli.toLowerCase()}" data-hari="${d.hari || 'Senin'}" role="article" aria-label="Jadwal ${d.nama}">
            <div class="card doctor-card shadow-sm h-100 ${todayClass ? 'today-card' : ''}">
              <div class="card-body">
                <div class="header-row">
                  <img src="${avatar}" alt="Foto ${d.nama}" class="rounded-circle" style="width:56px;height:56px;object-fit:cover;">
                  <div class="flex-grow-1">
                    <h5 class="card-title mb-0"><a href="#" onclick="showDoctorDetails(${i});return false;">${d.nama}</a></h5>
                    <small class="text-muted">${d.poli}</small>
                  </div>
                  <div class="text-end">
                    <div class="status-badge-large ${statusMeta.badge}" aria-hidden="true">${d.status}</div>
                  </div>
                </div>
                <p class="card-text"><i class="bi bi-clock me-2"></i>${d.jam}</p>
                ${d.keterangan ? `<p class="keterangan-trunc" title="${escapeHtml(d.keterangan)}">${shortKeterangan(d.keterangan)}</p>` : ''}
                <div class="d-flex gap-2 align-items-center">
                  ${todayBadge}
                  <a href="#" class="btn btn-sm btn-outline-primary ms-auto" onclick="showDoctorDetails(${i});return false;">Lihat Detail</a>
                </div>
              </div>
            </div>
          </div>
        `;
        
        container.insertAdjacentHTML('beforeend', card);
      });
    }
  });

  updateStats();
}

function getStatusClass(status) {
  const classes = {
    "Hadir": "bg-success",
    "Libur": "bg-danger",
    "Terlambat": "bg-warning text-dark"
  };
  return classes[status] || "bg-secondary";
}

function getStatusIcon(status) {
  const icons = {
    "Hadir": '<i class="bi bi-check-circle-fill text-success fs-2"></i>',
    "Libur": '<i class="bi bi-x-circle-fill text-danger fs-2"></i>',
    "Terlambat": '<i class="bi bi-clock-fill text-warning fs-2"></i>',
    "Reguler": '<i class="bi bi-calendar-check-fill text-info fs-2"></i>'
  };
  return icons[status] || '<i class="bi bi-question-circle-fill text-secondary fs-2"></i>';
}

// Utility: small HTML escape to use in title attributes
function escapeHtml(unsafe) {
  return String(unsafe).replace(/[&<>"']/g, function(m) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[m];
  });
}

function updateStats() {
  // Filter data based on active day filter
  const filteredJadwal = activeDayFilter 
    ? jadwal.filter(d => d.hari === activeDayFilter)
    : jadwal;
  
  document.getElementById("countHadir").textContent = filteredJadwal.filter(d => d.status === "Hadir").length;
  document.getElementById("countLibur").textContent = filteredJadwal.filter(d => d.status === "Libur").length;
  document.getElementById("countTerlambat").textContent = filteredJadwal.filter(d => d.status === "Terlambat").length;
}

// Set or toggle the active status filter (Hadir, Terlambat, Libur)
function setStatusFilter(status) {
  if (!status) return;
  if (activeStatusFilter === status) {
    activeStatusFilter = null; // toggle off
  } else {
    activeStatusFilter = status;
  }

  // Update UI active state for cards
  const hadirLink = document.querySelector('a.card-link[href="#hadir"]');
  const liburLink = document.querySelector('a.card-link[href="#libur"]');
  const terlambatLink = document.querySelector('a.card-link[href="#terlambat"]');
  [hadirLink, liburLink, terlambatLink].forEach(link => {
    if (!link) return;
    const href = (link.getAttribute('href') || '').replace('#','');
    if (activeStatusFilter && href === activeStatusFilter.toLowerCase()) {
      link.classList.add('active-filter');
    } else {
      link.classList.remove('active-filter');
    }
  });

  render();

  // Scroll to section when filter applied
  if (activeStatusFilter) {
    const anchor = document.getElementById(activeStatusFilter.toLowerCase());
    if (anchor) anchor.scrollIntoView({behavior: 'smooth', block: 'start'});
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Attach click handlers to the status cards
document.addEventListener('DOMContentLoaded', function() {
  const hadirLink = document.querySelector('a.card-link[href="#hadir"]');
  const liburLink = document.querySelector('a.card-link[href="#libur"]');
  const terlambatLink = document.querySelector('a.card-link[href="#terlambat"]');

  if (hadirLink) hadirLink.addEventListener('click', function(e){ e.preventDefault(); setStatusFilter('Hadir'); });
  if (liburLink) liburLink.addEventListener('click', function(e){ e.preventDefault(); setStatusFilter('Libur'); });
  if (terlambatLink) terlambatLink.addEventListener('click', function(e){ e.preventDefault(); setStatusFilter('Terlambat'); });
});

function filterPasien() {
  const searchInput = document.getElementById("searchPasien");
  const searchValue = searchInput ? searchInput.value.toLowerCase() : '';

  if (searchValue) {
    location.assign('#search-anchor');
  }

  const cards = document.querySelectorAll(".jadwal-card");
  const sections = document.querySelectorAll('.status-heading');
  const hrs = document.querySelectorAll('.status-heading + hr');
  let visibleCount = 0;

  // Hide all section headers and hrs first
  sections.forEach(s => s.style.display = 'none');
  hrs.forEach(h => h.style.display = 'none');

  cards.forEach(card => {
    const nama = card.getAttribute("data-nama");
    const poli = card.getAttribute("data-poli");

    // Check search filter only (day filter removed - patients only see today's schedule)
    const matchesSearch = !searchValue || nama.includes(searchValue) || poli.includes(searchValue);

    if (matchesSearch) {
      card.style.display = "";
      visibleCount++;
    } else {
      card.style.display = "none";
    }
  });

  // Show a message if no results are found
  let noResults = document.getElementById('no-results');
  if (visibleCount === 0 && searchValue) {
      if (!noResults) {
          noResults = document.createElement('div');
          noResults.id = 'no-results';
          noResults.className = 'col-12 text-center py-5';
          noResults.innerHTML = `
              <i class="bi bi-search fs-1 text-muted"></i>
              <p class="mt-3 text-muted">Tidak ada hasil untuk "${escapeHtml(searchValue)}".</p>
          `;
          container.appendChild(noResults);
      } else {
          noResults.innerHTML = `
              <i class="bi bi-search fs-1 text-muted"></i>
              <p class="mt-3 text-muted">Tidak ada hasil untuk "${escapeHtml(searchValue)}".</p>
          `;
      }
  } else {
      if (noResults) {
          noResults.remove();
      }
  }

  // If search is cleared, re-render to show sections
  if (!searchValue) {
    render();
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

function isScheduleToday(schedule) {
  if (schedule.tanggal) {
    const today = new Date();
    const scheduleDate = new Date(schedule.tanggal);
    return today.toDateString() === scheduleDate.toDateString();
  }
  return false;
}

// Listener untuk perubahan storage dari tab/window lain
window.addEventListener('storage', (event) => {
  console.log("Storage event triggered:", event.key);
  
  if (event.key === 'jadwalDokter') {
    // Reload jadwal dari database
    loadJadwalFromAPI().then(data => {
      jadwal = data;
      console.log("Jadwal updated from database:", jadwal.length);
      render();
    }).catch(error => {
      console.error('Failed to reload jadwal:', error);
    });
    
    // Clear and refresh notifications
    const notificationContainer = document.getElementById("notificationContainer");
    const notificationList = document.getElementById("notificationList");
    if (notificationContainer) notificationContainer.innerHTML = '';
    if (notificationList) notificationList.innerHTML = '';
    
    // Reset displayed notifications tracking
    displayedNotifications.clear();
    console.log("Cleared displayed notifications tracking");
    
    showChangeNotifications();
  }
  
  if (event.key === 'changeLog') {
    // ChangeLog is now handled by database
    console.log("ChangeLog updated from database");
  }
  
  if (event.key === 'viewedNotificationsPasien') {
    // Viewed notifications tracked in database
    console.log("[Pasien] Viewed notifications updated from database");
    updateNotificationBadge();
  }
});

// Function to show daily schedule modal
function showDailyScheduleModal() {
  // Get the day to display (selected day or today)
  let dayToDisplay = activeDayFilter;
  
  if (!dayToDisplay) {
    // Use current day of week
    const daysOfWeek = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    dayToDisplay = daysOfWeek[new Date().getDay()];
  }
  
  // Show modal
  const dailyScheduleModal = new bootstrap.Modal(document.getElementById('dailyScheduleModal'));
  dailyScheduleModal.show();
  
  // Set the selected day button
  const modalDayButtons = document.querySelectorAll('input[name="modalDayFilter"]');
  modalDayButtons.forEach(btn => {
    btn.checked = (btn.value === dayToDisplay);
  });
  
  // Add event listeners for day selection in modal (only once)
  const modal = document.getElementById('dailyScheduleModal');
  if (!modal.hasAttribute('data-listeners-attached')) {
    modalDayButtons.forEach(btn => {
      btn.addEventListener('change', function() {
        if (this.checked) {
          updateDailyScheduleContent(this.value);
        }
      });
    });
    modal.setAttribute('data-listeners-attached', 'true');
  }
  
  // Load initial content
  updateDailyScheduleContent(dayToDisplay);
}

// Function to update the daily schedule modal content
function updateDailyScheduleContent(dayToDisplay) {
  // Update title
  document.getElementById('dailyScheduleTitle').textContent = `Jadwal ${dayToDisplay}`;
  
  // Filter doctors for the selected day
  const doctorsForDay = jadwal.filter(d => d.hari === dayToDisplay);
  
  // Build HTML content
  let content = '';
  
  if (doctorsForDay.length === 0) {
    content = `
      <div class="text-center py-5">
        <i class="bi bi-calendar-x fs-1 text-muted mb-3 d-block"></i>
        <p class="text-muted">Tidak ada dokter yang praktik pada ${dayToDisplay}.</p>
      </div>
    `;
  } else {
    // Group by status
    const groupedByStatus = doctorsForDay.reduce((acc, d) => {
      const status = d.status || 'Tidak Diketahui';
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push(d);
      return acc;
    }, {});
    
    // Order of statuses
    const statusOrder = ['Hadir', 'Terlambat', 'Libur', 'Reguler'];
    
    statusOrder.forEach(status => {
      const doctors = groupedByStatus[status];
      if (doctors && doctors.length > 0) {
        const statusBadgeColor = {
          'Hadir': 'bg-success',
          'Libur': 'bg-danger',
          'Terlambat': 'bg-warning text-dark',
          'Reguler': 'bg-info'
        }[status] || 'bg-secondary';
        
        content += `
          <div class="mb-4">
            <h6 class="mb-3">
              <span class="badge ${statusBadgeColor}">${status}</span>
            </h6>
            <div class="list-group">
        `;
        
        doctors.forEach(d => {
          const avatar = d.photo ? d.photo : `https://ui-avatars.com/api/?name=${encodeURIComponent(d.nama)}&background=0D6EFD&color=fff&size=128`;
          content += `
            <div class="list-group-item">
              <div class="d-flex align-items-center">
                <img src="${avatar}" alt="Foto ${d.nama}" class="rounded-circle me-3" style="width:50px;height:50px;object-fit:cover;">
                <div class="flex-grow-1">
                  <h6 class="mb-1"><strong>${d.nama}</strong></h6>
                  <small class="text-muted d-block">${d.poli}</small>
                  <small class="text-primary"><i class="bi bi-clock me-1"></i>${d.jam}</small>
                  ${d.keterangan ? `<small class="d-block text-muted mt-1"><i class="bi bi-info-circle me-1"></i>${d.keterangan}</small>` : ''}
                </div>
              </div>
            </div>
          `;
        });
        
        content += `
            </div>
          </div>
        `;
      }
    });
  }
  
  // Update content
  document.getElementById('dailyScheduleContent').innerHTML = content;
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

// Initial render and notifications
console.log("Initializing pasien page...");
render();
showChangeNotifications();
console.log("Pasien page initialization complete");


