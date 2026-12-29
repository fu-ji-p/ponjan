let installPromptEvent = null;

function isInstalled() {
  return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

function isIOS() {
  // iPadOS は Mac を名乗るため、タッチ対応かどうかで見分ける
  return /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function updateInstallButton() {
  const canInstall = !isInstalled() && (installPromptEvent !== null || isIOS());
  document.getElementById("btn-install").style.display = canInstall ? "block" : "none";
}

function initInstall() {
  document.getElementById("btn-install").addEventListener("click", async () => {
    if (!installPromptEvent) {
      // iOS にはインストール用の API がないため、手順を表示する
      document.getElementById("ios-install-overlay").classList.add("active");
      return;
    }
    const promptEvent = installPromptEvent;
    installPromptEvent = null;
    await promptEvent.prompt();
    updateInstallButton();
  });

  document.getElementById("ios-install-close").addEventListener("click", () => {
    document.getElementById("ios-install-overlay").classList.remove("active");
  });

  updateInstallButton();
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPromptEvent = event;
  updateInstallButton();
});

window.addEventListener("appinstalled", () => {
  installPromptEvent = null;
  updateInstallButton();
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js")
    .catch(error => console.warn("Service worker の登録に失敗しました", error));
}
