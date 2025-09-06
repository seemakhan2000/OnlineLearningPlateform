
const API_URL = `${CONFIG.API_BASE_URL}/admin/login`;
const form = document.getElementById("adminLoginForm");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        localStorage.setItem("admin", JSON.stringify(data));
        showToast("Login successful", "success");
        setTimeout(() => window.location.href = "manage-content.html", 1000);
      } else {
        showToast(data.message || "Invalid credentials", "error");
      }
    } catch (err) {
      showToast("Server error", "error");
    }
  });
}



