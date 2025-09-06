
const API_URL = CONFIG.API_BASE_URL;

function getValidToken() {
  const token = localStorage.getItem("token");
  const expiry = localStorage.getItem("token_expiry");

  if (!token || !expiry) return null;

  if (Date.now() > parseInt(expiry)) {
    localStorage.removeItem("token");
    localStorage.removeItem("token_expiry");
    return null;
  }

  return token;
}

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    showToast("Please fill all fields", "warning");
    return;
  }

  try {
    const res = await fetch(`${API_URL}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showToast(data.message || "Login failed", "danger");
      return;
    }

  const expiryTime = Date.now() + 8 * 60 * 60 * 1000;
    localStorage.setItem("token", data.token);
    localStorage.setItem("token_expiry", expiryTime);

    showToast("Login successful", "success");

    setTimeout(() => {
      const redirectFile = localStorage.getItem("redirectAfterLogin");

      if (redirectFile) {
        window.open(redirectFile, "_blank"); 
        localStorage.removeItem("redirectAfterLogin");
      }
     window.location.href = "index.html";

    }, 1000);

  } catch (err) {
    console.error(err);
    showToast("Server error, try again", "danger");
  }
});

function checkAutoLogout() {
  const expiry = localStorage.getItem("token_expiry");

  if (!expiry) return;

  if (Date.now() > parseInt(expiry)) {
    logoutUser(); 
  } else {
    const remaining = parseInt(expiry) - Date.now();
    setTimeout(checkAutoLogout, remaining); 
  }
}
function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("token_expiry");
  showToast("Logged out successfully", "success");
  setTimeout(() => {
    window.location.href = "login.html"; 
  }, 1000);
}

document.addEventListener("DOMContentLoaded", () => {
  checkAutoLogout();
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      logoutUser();
    });
  }
});

