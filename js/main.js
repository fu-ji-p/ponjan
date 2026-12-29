function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function showConfirm(message, onConfirm) {
  const overlay = document.getElementById("confirm-overlay");
  document.getElementById("confirm-message").textContent = message;
  overlay.classList.add("active");

  document.getElementById("confirm-ok").onclick = () => {
    overlay.classList.remove("active");
    onConfirm();
  };
  document.getElementById("confirm-cancel").onclick = () => {
    overlay.classList.remove("active");
  };
}

document.addEventListener("DOMContentLoaded", () => {
  initStartScreen();
  initPlayerSetupScreen();
  initGameScreen();
  initResultScreen();
  initHistoryScreen();
  initInstall();

  navigateTo("start");
});
