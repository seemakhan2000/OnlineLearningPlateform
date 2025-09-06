const API_URL = `${CONFIG.API_BASE_URL}/content`;

document.getElementById("contentForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.target;
  const formData = new FormData(form);
  

  try {
   const res = await fetch(`${API_URL}/add`, { method: "POST", body: formData });
const data = await res.json();
console.log("Upload response:", data);
    if (data.success) {
      showToast("Content uploaded successfully!", "success");
      form.reset();
      form.querySelector('input[type="file"]').value = "";
      fetchContents();
    } else {
      showToast(data.message || "Failed to upload", "error");
    }
  } catch (err) {
    console.error(err);
    showToast("Error uploading content", "error");
  }
});

async function fetchContents() {
  try {
    const res = await fetch(API_URL);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || "Failed to fetch");

    const tbody = document.getElementById("contentList");
    tbody.innerHTML = "";

    json.data.forEach((c, i) => {
      tbody.innerHTML += `
        <tr>
          <td>${i + 1}</td>
          <td>${c.title}</td>
          <td>${c.course}</td>
          <td><span class="badge bg-info">${c.type}</span></td>
          <td>
            <a href="${c.fileUrl}" target="_blank" class="btn btn-sm btn-outline-primary">View</a>
            <button class="btn btn-sm btn-outline-warning" onclick="editContent('${c._id}')">Edit</button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteContent('${c._id}')">Delete</button>
          </td>
        </tr>`;
    });
  } catch (err) {
    console.error(err);
    showToast("Error fetching contents", "error");
  }
}

let editModal = new bootstrap.Modal(document.getElementById("editModal"));

async function editContent(id) {
  try {
    const res = await fetch(API_URL);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || "Failed to fetch");

    const content = json.data.find((c) => c._id === id);
    if (!content) return;

    document.getElementById("editId").value = content._id;
    document.getElementById("editTitle").value = content.title || "";
    document.getElementById("editCourse").value = content.course || "";
    document.getElementById("editType").value = content.type || "";

    editModal.show();
  } catch (err) {
    console.error(err);
    showToast("Error loading content", "error");
  }
}

document.getElementById("editForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("editId").value;
  const form = e.target;
  const formData = new FormData();
  formData.append("title", document.getElementById("editTitle").value);
  formData.append("course", document.getElementById("editCourse").value);
  formData.append("type", document.getElementById("editType").value);
  const fileInput = document.getElementById("editFile");
  if (fileInput.files.length > 0) {
    formData.append("file", fileInput.files[0]);
  }

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      body: formData
    });
    const data = await res.json();

    if (data.success) {
      showToast("Content updated successfully!", "success");
      editModal.hide();
      fetchContents();
      form.reset();
    } else {
      showToast(data.message || "Failed to update content", "error");
    }
  } catch (err) {
    console.error(err);
    showToast("Error updating content", "error");
  }
});


async function deleteContent(id) {
  if (!confirm("Are you sure you want to delete this content?")) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      showToast("Content deleted!", "success");
      fetchContents();
    } else {
      showToast(data.message, "error");
    }
  } catch (err) {
    console.error(err);
    showToast("Error deleting content", "error");
  }
}
document.addEventListener("DOMContentLoaded", fetchContents);
document.addEventListener("DOMContentLoaded", () => {
  const fileInput = document.getElementById("fileInput");

  function applyAccept() {
    const t = (document.querySelector('input[name="type"]:checked')?.value || "").toLowerCase();
    if (t === "pdf") {
      fileInput.accept = "application/pdf,.pdf";
    } else if (t === "video") {
      fileInput.accept = "video/*,.mp4,.mpeg,.mov";
    } else {
      fileInput.accept = "image/*,.jpg,.jpeg,.png,.gif,.webp";
    }
  }

  document.querySelectorAll('input[name="type"]').forEach(r => r.addEventListener("change", applyAccept));
  applyAccept();
});


function handleDownload(contentId) {
  let user = null;
  try {
    const raw = localStorage.getItem("edu_user");
    user = raw ? JSON.parse(raw) : null;
  } catch (e) {
    user = null;
  }

  if (!user || Object.keys(user).length === 0) {
    localStorage.setItem("redirectAfterLogin", `/api/content/download/${contentId}`);
    window.location.href = "login.html";
    return;
  }
  window.location.href = `${CONFIG.API_BASE_URL}/content/download/${contentId}?token=${user.token}`;
}
