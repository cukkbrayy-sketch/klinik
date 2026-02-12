const ADMIN_EMAIL = "admin@rumahsakit.com";
const ADMIN_PASSWORD = "admin123";

function selectRole(role) {
  document.getElementById("role").value = role;
  const adminFields = document.getElementById("adminLoginFields");
  const backButton = document.getElementById("backButton");

  // Show admin fields if admin is selected
  if (role === "admin") {
    adminFields.classList.remove("d-none");
    // enable admin inputs so validation applies
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    if (emailInput) emailInput.disabled = false;
    if (passwordInput) passwordInput.disabled = false;
  } else {
    adminFields.classList.add("d-none");
    // disable admin inputs to avoid HTML5 required validation blocking pasien login
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    if (emailInput) emailInput.disabled = true;
    if (passwordInput) passwordInput.disabled = true;
  }

  // Show the back button
  if (backButton) {
      backButton.style.display = 'block';
  }
}

function clearRoleSelection() {
  document.getElementById("role").value = "";
  const adminFields = document.getElementById("adminLoginFields");
  const backButton = document.getElementById("backButton");
  const pasienBtn = document.getElementById("pasienBtn");
  const adminBtn = document.getElementById("adminBtn");

  // Hide admin fields and back button
  adminFields.classList.add("d-none");
  if (backButton) {
      backButton.style.display = 'none';
  }

  // Reset button states
  if (pasienBtn) pasienBtn.classList.remove("active");
  if (adminBtn) adminBtn.classList.remove("active");

  // Clear input fields
  const emailEl = document.getElementById("email");
  const passEl = document.getElementById("password");
  if (emailEl) {
    emailEl.value = "";
    emailEl.disabled = true;
  }
  if (passEl) {
    passEl.value = "";
    passEl.disabled = true;
  }
}

async function login(event) {
  event.preventDefault();
  const role = document.getElementById("role").value;

  if (!role) {
    showAlert('Silakan pilih peran Anda (Pasien atau Admin).', 'warning');
    return;
  }

  // For pasien role, allow direct access without credentials
  if (role === "pasien") {
    const submitButton = event.target.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Loading...';

    try {
      // Try API login first, fallback to direct access
      let response;
      try {
        response = await API.login({ role: 'pasien' });
      } catch (apiError) {
        console.log('API not available, using direct access');
        response = { success: true, token: 'pasien-token', user: { role: 'pasien' } };
      }
      
      if (response.success) {
        // Store session info in sessionStorage (not localStorage)
        sessionStorage.setItem("userRole", role);
        sessionStorage.setItem("authToken", response.token);
        sessionStorage.setItem("userInfo", JSON.stringify(response.user));
        
        setTimeout(() => {
          window.location.href = "pasien.html";
        }, 500);
      } else {
        throw new Error(response.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login failed:', error);
      showAlert('Gagal masuk. Silakan coba lagi.', 'danger');
      submitButton.disabled = false;
      submitButton.innerHTML = '<i class="bi bi-box-arrow-in-right me-2"></i><span id="loginText">Masuk</span>';
    }
    return;
  }

  // For admin role, require credentials
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    showAlert('Email dan password harus diisi untuk admin.', 'warning');
    return;
  }

  const credentials = { role, email, password };

  const submitButton = event.target.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Loading...';

  try {
    // Try API login first, fallback to hardcoded credentials
    let response;
    try {
      response = await API.login(credentials);
    } catch (apiError) {
      console.log('API not available, using hardcoded credentials');
      response = null;
    }
    
    if (response && response.success) {
      // Store session info in sessionStorage
      sessionStorage.setItem("userRole", role);
      sessionStorage.setItem("authToken", response.token);
      sessionStorage.setItem("userInfo", JSON.stringify(response.user));
      
      setTimeout(() => {
        window.location.href = "admin.html";
      }, 500);
    } else {
      // Fallback to hardcoded credentials for admin
      if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
        showAlert('Email atau password admin salah.', 'danger');
        submitButton.disabled = false;
        submitButton.innerHTML = '<i class="bi bi-box-arrow-in-right me-2"></i><span id="loginText">Masuk</span>';
        return;
      }
      
      // Fallback login successful
      sessionStorage.setItem("userRole", role);
      setTimeout(() => {
        window.location.href = "admin.html";
      }, 500);
    }
  } catch (error) {
    console.error('Login error:', error);
    showAlert('Terjadi kesalahan. Silakan coba lagi.', 'danger');
    submitButton.disabled = false;
    submitButton.innerHTML = '<i class="bi bi-box-arrow-in-right me-2"></i><span id="loginText">Masuk</span>';
  }
}

function showAlert(message, type) {
  const alertContainer = document.getElementById('alertContainer');
  const alert = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
  alertContainer.innerHTML = alert;
}

// Event listener for the back button
document.addEventListener('DOMContentLoaded', () => {
    const backButton = document.getElementById('backButton');
    if (backButton) {
        backButton.addEventListener('click', clearRoleSelection);
    }
  // Ensure admin inputs are disabled initially to prevent HTML5 validation
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  if (emailInput) emailInput.disabled = true;
  if (passwordInput) passwordInput.disabled = true;
});
