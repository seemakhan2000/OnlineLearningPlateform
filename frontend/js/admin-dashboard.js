const API_URL = CONFIG.API_BASE_URL;

async function loadFullDashboard() {
  try {
    const res = await fetch(`${API_URL}/admin/full-dashboard`);
    const data = await res.json();

    if (!data.success) throw new Error("Failed to load dashboard");

    
    document.getElementById("totalUsers").innerText = data.stats.usersCount;
    document.getElementById("totalContents").innerText = data.stats.contentsCount;
    document.getElementById("totalDownloads").innerText = data.stats.downloadsCount;

    
    const userActivity = document.getElementById("userActivity");
    userActivity.innerHTML = "";
    data.users.forEach(u => {
      userActivity.innerHTML += `
        <tr>
          <td>${u.name}</td>
          <td>${u.email}</td>
          <td>${u.downloads.length} (${u.downloads.join(", ")})</td>
        </tr>
      `;
    });

    const contentList = document.getElementById("contentList");
    contentList.innerHTML = "";
    data.contents.forEach(c => {
      contentList.innerHTML += `
        <tr>
          <td>${c.title}</td>
          <td>${c.course}</td>
          <td>${c.type}</td>
          <td>${c.downloadCount || 0}</td>
           <td>
        <button class="btn btn-sm btn-danger" onclick="deleteContent('${c._id}')">
          Delete
        </button>
      </td>
        </tr>
      `;
    });

  } catch (err) {
    console.error("❌ Dashboard error:", err.message);
    document.getElementById("analytics").innerHTML = `<p class="text-danger">Error loading dashboard</p>`;
  }
}

document.addEventListener("DOMContentLoaded", loadFullDashboard);
async function deleteContent(contentId) {
  if (!confirm("Are you sure you want to delete this content?")) return;

  try {
    const res = await fetch(`${API_URL}/admin/content/${contentId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" }
    });

    const data = await res.json();
    if (!data.success) throw new Error(data.message || "Failed to delete");

    showToast("Content deleted successfully!" , "success");
    loadFullDashboard(); 
  } catch (err) {
    showToast("Error deleting content" , "danger");
  }
}
