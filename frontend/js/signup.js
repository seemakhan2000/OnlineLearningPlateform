
    document.getElementById("signupForm").addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("name").value;
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;

      try {
        const res = await fetch(`${CONFIG.API_BASE_URL}/users/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();
    if (res.ok) {
      showToast(data.message || "Signup successful!", "success");
      setTimeout(() => window.location.href = "login.html", 1000);
    } else {
      showToast(data.message || "Signup failed!", "error");
    }
  } catch (error) {
    showToast("Error: " + error.message, "error");
  }
});