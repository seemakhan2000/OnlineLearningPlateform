
const API_BASE = CONFIG.API_BASE_URL;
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

function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("token_expiry");
  showToast("Logged out successfully", "success");
}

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
function renderAuthButtons() {
  const container = document.getElementById("authButtons");
  if (!container) return;

  const token = getValidToken();

  if (token) {
    container.innerHTML = `
      <span id="logoutText" class="text-light" style="cursor:pointer;">Logout</span>
    `;
    document.getElementById("logoutText").addEventListener("click", () => {
      logoutUser();
      renderAuthButtons(); 
    });
  } else {
    container.innerHTML = "";
  }
}

const API_URL = `${CONFIG.API_BASE_URL}/content`;
async function loadIndexContents() {
  try {
    const res = await fetch(API_URL);
    const json = await res.json();

    if (!json.success) throw new Error(json.message || "Failed to fetch");

    const contents = json.data;  
    const container = document.getElementById("course-list");
    container.innerHTML = "";

    if (!contents.length) {
      container.innerHTML = `<p class="text-muted">No courses available.</p>`;
      return;
    }

    contents.forEach((c) => {
      container.innerHTML += `
        <div class="col-md-4">
          <div class="card mb-3 shadow-sm h-100">
            <div class="card-body">
              <h5 class="card-title">${c.title}</h5>
              <p><strong>Course:</strong> ${c.course}</p>
              <p><span class="badge bg-info">${c.type}</span></p>
              
              <!-- View Button (only icon) -->
              <a href="${c.fileUrl || '#'}" target="_blank" class="btn btn-sm btn-outline-primary me-2" title="View">
                <i class="bi bi-eye"></i>
              </a>
              
              <!-- Download Button -->
              <a href="javascript:void(0)" 
                 onclick="handleDownload('${c.fileUrl}', '${c._id}')" 
                 class="btn btn-sm btn-outline-success me-2" 
                 title="Download">
                 <i class="bi bi-download"></i>
              </a>

              <!-- Download Count -->
              <span >
                ${c.downloadCount || 0} Downloads
              </span>
            </div>
          </div>
        </div>
      `;
    });
  } catch (err) {
    console.error(err);
    document.getElementById("course-list").innerHTML = `<p class="text-danger">Error loading courses</p>`;
  }
}
document.addEventListener("DOMContentLoaded", loadIndexContents);
const COURSES_API = `${API_BASE}/courses`;

async function loadCourses(search = "") {
  try {
    const url = search
      ? `${COURSES_API}?search=${encodeURIComponent(search)}`
      : COURSES_API;

    const res = await fetch(url);
    const json = await res.json();

    if (!json.success) throw new Error(json.message || "Failed to fetch");

    const courses = json.data;
    const container = document.getElementById("course-list");
    container.innerHTML = "";

    if (!courses.length) {
      container.innerHTML = `<p class="text-muted">No courses found.</p>`;
      return;
    }

    courses.forEach((c) => {
      container.innerHTML += `
        <div class="col-md-4">
          <div class="card shadow-sm h-100">
            <div class="card-body">
              <h5 class="card-title">${c.title}</h5>
              <p><strong>Course:</strong> ${c.course}</p>
              <p><span class="badge bg-info">${c.type}</span></p>
              <p><small class="text-muted">Created: ${new Date(c.createdAt).toLocaleDateString()}</small></p>

              <!-- View Button -->
              <a href="${c.fileUrl || '#'}" 
                 target="_blank" 
                 class="btn btn-sm btn-outline-primary me-2" 
                 title="View">
                 <i class="bi bi-eye"></i>
              </a>

              <!-- Download Button -->
              <a href="javascript:void(0)" 
                 onclick="handleDownload('${c.fileUrl || ''}', '${c._id}')" 
                 class="btn btn-sm btn-outline-success me-2" 
                 title="Download">
                 <i class="bi bi-download"></i>
              </a>
              
              <!-- Download Count Badge -->
              <span>${c.downloadCount || 0} Downloads</span>
            </div>
          </div>
        </div>
      `;
    });
  } catch (err) {
    console.error(err);
    document.getElementById("course-list").innerHTML = `<p class="text-danger">Error loading courses</p>`;
  }
}
async function handleDownload(fileUrl, contentId) {
  const token = getValidToken();

  if (!token) {
    if (fileUrl && fileUrl !== "#") {
      localStorage.setItem("redirectAfterLogin", fileUrl);
    }
    window.location.href = "login.html";
    return;
  }

  try {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.setAttribute("download", ""); 
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    const res = await fetch(`${API_BASE}/users/downloads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify({ contentId })
    });

    const data = await res.json();
    if (!res.ok) {
      showToast(data.message || "Download log failed", "danger");
      return;
    }
    await loadCourses();
  } catch (err) {
    showToast("Error during download", "danger");
  }
}
document.addEventListener("DOMContentLoaded", () => {
  checkAutoLogout();
  renderAuthButtons();
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    loadCourses();
    searchInput.addEventListener("input", (e) => {
      loadCourses(e.target.value.trim());
    });
  }
  if (document.getElementById("course-list")) {
    loadIndexContents();
  }
});
