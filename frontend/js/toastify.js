function showToast(message, type = 'success') {
  const container = document.getElementById('customToastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `custom-toast ${type}`;
  toast.innerHTML = `
    <div class="toast-icon">
      <i class="bi ${type === 'success' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i>
    </div>
    <div>${message}</div>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}