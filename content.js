(() => {
  if (document.getElementById("lc-contest-lock-overlay")) return;

  let contestEndTime = 0;
  let timerInterval = null;
  let focusViolations = 0;

  const overlay = document.createElement("div");
  overlay.id = "lc-contest-lock-overlay";
  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    zIndex: "2147483645",
    backgroundColor: "rgba(9, 13, 22, 0.96)",
    backdropFilter: "blur(8px)",
    color: "#f8fafc",
    display: "none",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    textAlign: "center",
    padding: "24px"
  });

  overlay.innerHTML = `
    <div style="max-width: 460px; background: #0f172a; border: 1px solid #1e293b; border-radius: 16px; padding: 28px 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.7);">
      <div style="display: inline-block; padding: 4px 12px; border-radius: 999px; background: #450a0a; color: #fca5a5; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 12px;">
        Contest Lock Active
      </div>
      <h2 id="lc-lock-heading" style="margin: 0 0 8px; font-size: 20px; font-weight: 700; color: #ffffff;">
        Not in Fullscreen
      </h2>
      <p id="lc-lock-subtext" style="margin: 0 0 18px; font-size: 13px; line-height: 1.5; color: #94a3b8;">
        You exited fullscreen mode. Click below to re-enter fullscreen (or use browser fullscreen <b>Ctrl+Cmd+F</b> / <b>F11</b> so page reloads stay fullscreen).
      </p>
      <div id="lc-lock-timer" style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 32px; font-weight: 700; color: #fb923c; margin-bottom: 18px;">
        01:30:00
      </div>
      <button id="lc-enter-fs-btn" type="button" style="width: 100%; padding: 12px 18px; background: #ea580c; color: #ffffff; border: none; border-radius: 10px; font-size: 14px; font-weight: 700; cursor: pointer;">
        Enter Contest Fullscreen
      </button>
      <div id="lc-violation-counter" style="margin-top: 14px; font-size: 11px; color: #64748b;">
        Focus breaks recorded: 0
      </div>
    </div>
  `;

  document.documentElement.appendChild(overlay);

  const headingEl = overlay.querySelector("#lc-lock-heading");
  const subtextEl = overlay.querySelector("#lc-lock-subtext");
  const timerEl = overlay.querySelector("#lc-lock-timer");
  const enterFsBtn = overlay.querySelector("#lc-enter-fs-btn");
  const violationEl = overlay.querySelector("#lc-violation-counter");

  function isLockActive() {
    return contestEndTime > Date.now();
  }

  // True for both Element Fullscreen (requestFullscreen) AND Chrome Window Fullscreen (F11 / Ctrl+Cmd+F)
  function isInFullscreen() {
    const elementFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const windowFs =
      window.innerHeight >= screen.height - 2 && window.innerWidth >= screen.width - 2;
    return elementFs || windowFs;
  }

  async function requestContestFullscreen() {
    if (isInFullscreen()) return;
    const target = document.documentElement;
    try {
      if (target.requestFullscreen) {
        await target.requestFullscreen();
      } else if (target.webkitRequestFullscreen) {
        await target.webkitRequestFullscreen();
      }
    } catch (_) {}
  }

  function formatRemaining(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = String(Math.floor(total / 3600)).padStart(2, "0");
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  }

  function syncOverlayState(reason) {
    if (!isLockActive()) {
      overlay.style.display = "none";
      clearInterval(timerInterval);
      if ((document.fullscreenElement || document.webkitFullscreenElement) && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      return;
    }

    timerEl.textContent = formatRemaining(contestEndTime - Date.now());

    const windowHidden = document.hidden || !document.hasFocus();
    const fsActive = isInFullscreen();

    if (fsActive && !windowHidden) {
      overlay.style.display = "none";
      return;
    }

    if (reason === "blur" || windowHidden) {
      headingEl.textContent = "Window Focus Lost";
      subtextEl.textContent = "Switching windows or tabs is restricted during a locked contest.";
    } else {
      headingEl.textContent = "Not in Fullscreen";
      subtextEl.innerHTML =
        "You exited fullscreen mode. Click below to re-enter fullscreen (tip: use <b>Ctrl+Cmd+F</b> on Mac or <b>F11</b> on Windows so switching contests never exits fullscreen).";
    }

    overlay.style.display = "flex";
  }

  enterFsBtn.addEventListener("click", async () => {
    await requestContestFullscreen();
    syncOverlayState();
  });

  overlay.addEventListener("click", async () => {
    await requestContestFullscreen();
    syncOverlayState();
  });

  // React immediately with zero delay on fullscreen exit or window resize
  document.addEventListener("fullscreenchange", () => syncOverlayState("fullscreen"));
  document.addEventListener("webkitfullscreenchange", () => syncOverlayState("fullscreen"));
  window.addEventListener("resize", () => syncOverlayState("resize"));

  window.addEventListener("blur", () => {
    if (!isLockActive()) return;
    focusViolations += 1;
    violationEl.textContent = `Focus breaks recorded: ${focusViolations}`;
    syncOverlayState("blur");
  });

  window.addEventListener("focus", () => syncOverlayState("focus"));
  document.addEventListener("visibilitychange", () => syncOverlayState("visibility"));

  function applyEndTime(endTime) {
    contestEndTime = endTime || 0;
    clearInterval(timerInterval);

    if (isLockActive()) {
      focusViolations = 0;
      violationEl.textContent = "Focus breaks recorded: 0";
      syncOverlayState();
      timerInterval = setInterval(() => {
        if (!isLockActive()) {
          syncOverlayState();
        } else {
          timerEl.textContent = formatRemaining(contestEndTime - Date.now());
        }
      }, 250);
    } else {
      syncOverlayState();
    }
  }

  chrome.storage.local.get("contestEndTime", ({ contestEndTime: stored }) => {
    applyEndTime(stored);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.contestEndTime) {
      applyEndTime(changes.contestEndTime.newValue);
    }
  });
})();