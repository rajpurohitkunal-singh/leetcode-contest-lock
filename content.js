(() => {
  const OVERLAY_ID = "lc-contest-lock-overlay";
  let timerInterval = null;
  let focusViolations = 0;
  let isCurrentlyLocked = false;

  function formatTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  }

  function removeOverlay() {
    clearInterval(timerInterval);
    const existing = document.getElementById(OVERLAY_ID);
    if (existing) existing.remove();
  }

  function showOverlay(endTime, reasonText = "Fullscreen mode is required during an active contest.") {
    let overlay = document.getElementById(OVERLAY_ID);

    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = OVERLAY_ID;
      Object.assign(overlay.style, {
        position: "fixed",
        inset: "0",
        zIndex: "2147483647",
        backgroundColor: "#090d16",
        color: "#f8fafc",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        textAlign: "center",
        padding: "24px"
      });

      overlay.innerHTML = `
        <div style="padding: 6px 14px; border-radius: 999px; background: #450a0a; color: #fca5a5; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 16px;">
          Contest Lockdown Active
        </div>
        <div id="lc-lock-clock" style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 48px; font-weight: 700; margin-bottom: 12px;">
          01:30:00
        </div>
        <p id="lc-lock-reason" style="color: #94a3b8; font-size: 16px; max-width: 460px; margin: 0 0 8px;">
          ${reasonText}
        </p>
        <p id="lc-lock-violations" style="color: #f97316; font-size: 14px; font-weight: 600; margin: 0 0 24px;">
          Focus breaks detected: ${focusViolations}
        </p>
        <button id="lc-enter-fullscreen-btn" style="padding: 14px 28px; font-size: 16px; font-weight: 600; color: #ffffff; background: #ea580c; border: none; border-radius: 10px; cursor: pointer;">
          Enter Contest Fullscreen
        </button>
      `;

      document.body.appendChild(overlay);

      document.getElementById("lc-enter-fullscreen-btn").addEventListener("click", async () => {
        try {
          await document.documentElement.requestFullscreen();
          removeOverlay();
        } catch (err) {
          console.warn("Fullscreen request blocked:", err);
        }
      });
    } else {
      document.getElementById("lc-lock-reason").textContent = reasonText;
      document.getElementById("lc-lock-violations").textContent = `Focus breaks detected: ${focusViolations}`;
    }

    clearInterval(timerInterval);
    const updateClock = () => {
      const remaining = endTime - Date.now();
      if (remaining <= 0) {
        isCurrentlyLocked = false;
        removeOverlay();
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        return;
      }
      const clockEl = document.getElementById("lc-lock-clock");
      if (clockEl) clockEl.textContent = formatTime(remaining);
    };

    updateClock();
    timerInterval = setInterval(updateClock, 250);
  }

  async function syncLockState() {
    const { contestEndTime } = await chrome.storage.local.get("contestEndTime");

    if (contestEndTime && contestEndTime > Date.now()) {
      isCurrentlyLocked = true;
      if (!document.fullscreenElement) {
        showOverlay(contestEndTime);
      }
    } else {
      isCurrentlyLocked = false;
      removeOverlay();
    }
  }

  // Detect pressing Esc or exiting fullscreen
  document.addEventListener("fullscreenchange", async () => {
    if (!isCurrentlyLocked) return;
    if (!document.fullscreenElement) {
      const { contestEndTime } = await chrome.storage.local.get("contestEndTime");
      if (contestEndTime && contestEndTime > Date.now()) {
        focusViolations += 1;
        showOverlay(contestEndTime, "You exited fullscreen. Click below to resume the contest.");
      }
    } else {
      removeOverlay();
    }
  });

  // Detect switching apps or windows (Cmd+Tab / Alt+Tab)
  document.addEventListener("visibilitychange", async () => {
    if (!isCurrentlyLocked || !document.hidden) return;
    const { contestEndTime } = await chrome.storage.local.get("contestEndTime");
    if (contestEndTime && contestEndTime > Date.now()) {
      focusViolations += 1;
      showOverlay(contestEndTime, "Window focus was lost. Stay inside the contest window.");
    }
  });

  window.addEventListener("blur", () => {
    if (!isCurrentlyLocked) return;
    setTimeout(async () => {
      if (!document.hasFocus() && document.activeElement?.tagName !== "IFRAME") {
        const { contestEndTime } = await chrome.storage.local.get("contestEndTime");
        if (contestEndTime && contestEndTime > Date.now()) {
          focusViolations += 1;
          showOverlay(contestEndTime, "Window focus was lost. Stay inside the contest window.");
        }
      }
    }, 200);
  });

  // React immediately when you start or finish a contest in the popup
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes.contestEndTime) {
      focusViolations = 0;
      syncLockState();
    }
  });

  syncLockState();
})();