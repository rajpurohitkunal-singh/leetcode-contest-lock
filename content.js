(() => {
  if (document.getElementById("lc-contest-lock-overlay")) return;

  let contestEndTime = 0;
  let popupOpenUntil = 0;
  let timerInterval = null;
  let blurCheckTimeout = null;
  let focusViolations = 0;
  let hasEnteredFullscreenOnce = false;
  let visitedContestLobby = isLobbyPath(window.location.pathname);

  function isLobbyPath(pathname) {
    return pathname === "/contest" || pathname === "/contest/";
  }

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
    padding: "24px",
    cursor: "pointer"
  });

  overlay.innerHTML = `
    <div style="max-width: 460px; background: #0f172a; border: 1px solid #1e293b; border-radius: 16px; padding: 28px 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.7);">
      <div style="display: inline-block; padding: 4px 12px; border-radius: 999px; background: #450a0a; color: #fca5a5; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 12px;">
        Contest Lock Active
      </div>
      <h2 id="lc-lock-heading" style="margin: 0 0 8px; font-size: 20px; font-weight: 700; color: #ffffff;">
        Contest Lock Ready
      </h2>
      <p id="lc-lock-subtext" style="margin: 0 0 18px; font-size: 13px; line-height: 1.5; color: #94a3b8;">
        Click anywhere or press the button below to enter contest fullscreen.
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

  function isPopupOpen() {
    return popupOpenUntil > Date.now();
  }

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

  function isRealWindowBlur() {
    if (document.hidden) return true;
    if (isPopupOpen()) return false;
    // In fullscreen, the browser occupies the entire display Space; clicking Chrome's
    // own toolbar/extension icon keeps document.hidden === false, whereas Cmd+Tab or
    // switching Spaces sets document.hidden === true.
    if (isInFullscreen()) return false;
    return !document.hasFocus();
  }

  function syncOverlayState(reason) {
    if (isLobbyPath(window.location.pathname)) {
      visitedContestLobby = true;
    }

    if (!isLockActive()) {
      overlay.style.display = "none";
      hasEnteredFullscreenOnce = false;
      clearInterval(timerInterval);
      if ((document.fullscreenElement || document.webkitFullscreenElement) && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      return;
    }

    timerEl.textContent = formatRemaining(contestEndTime - Date.now());

    const windowLost = isRealWindowBlur();
    const fsActive = isInFullscreen();

    if (fsActive && !windowLost) {
      hasEnteredFullscreenOnce = true;
      overlay.style.display = "none";
      return;
    }

    if (reason === "blur" || windowLost) {
      headingEl.textContent = "Window Focus Lost";
      subtextEl.textContent = "Switching windows or tabs is restricted during a locked contest.";
    } else if (!hasEnteredFullscreenOnce) {
      headingEl.textContent = "Contest Lock Ready";
      subtextEl.textContent = "Click anywhere or press the button below to enter contest fullscreen.";
    } else {
      headingEl.textContent = "Not in Fullscreen";
      subtextEl.innerHTML =
        "You exited fullscreen mode. Click anywhere to resume fullscreen (tip: <b>Ctrl+Cmd+F</b> on Mac or <b>F11</b> on Windows keeps fullscreen across reloads).";
    }

    overlay.style.display = "flex";
  }

  // Intercept LeetCode's top-left back arrow inside a contest page so it routes via history.back()
  document.addEventListener(
    "click",
    (e) => {
      if (!isLockActive() || !visitedContestLobby || isLobbyPath(window.location.pathname)) return;

      const clickable = e.target.closest("a, button, [role='button']");
      if (!clickable) return;

      const anchor = e.target.closest("a[href]");
      if (anchor) {
        try {
          const targetUrl = new URL(anchor.href, window.location.origin);
          if (targetUrl.origin === window.location.origin && isLobbyPath(targetUrl.pathname)) {
            e.preventDefault();
            e.stopPropagation();
            window.history.back();
            return;
          }
        } catch (_) {}
      }

      const rect = clickable.getBoundingClientRect();
      const text = (clickable.textContent || "").trim();
      if (text === "" && rect.top < 160 && rect.left < 360 && rect.width <= 48 && rect.height <= 48) {
        e.preventDefault();
        e.stopPropagation();
        window.history.back();
      }
    },
    true
  );

  enterFsBtn.addEventListener("click", async () => {
    await requestContestFullscreen();
    syncOverlayState();
  });

  overlay.addEventListener("click", async () => {
    await requestContestFullscreen();
    syncOverlayState();
  });

  document.addEventListener("fullscreenchange", () => syncOverlayState("fullscreen"));
  document.addEventListener("webkitfullscreenchange", () => syncOverlayState("fullscreen"));
  window.addEventListener("resize", () => syncOverlayState("resize"));
  window.addEventListener("popstate", () => syncOverlayState("popstate"));

  window.addEventListener("blur", () => {
    if (!isLockActive()) return;
    clearTimeout(blurCheckTimeout);
    blurCheckTimeout = setTimeout(() => {
      if (!isLockActive() || !isRealWindowBlur()) return;
      focusViolations += 1;
      violationEl.textContent = `Focus breaks recorded: ${focusViolations}`;
      syncOverlayState("blur");
    }, 200);
  });

  window.addEventListener("focus", () => {
    clearTimeout(blurCheckTimeout);
    syncOverlayState("focus");
  });

  document.addEventListener("visibilitychange", () => {
    if (!isLockActive()) return;
    if (document.hidden) {
      clearTimeout(blurCheckTimeout);
      focusViolations += 1;
      violationEl.textContent = `Focus breaks recorded: ${focusViolations}`;
      syncOverlayState("blur");
    } else {
      syncOverlayState("focus");
    }
  });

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

  chrome.storage.local.get(["contestEndTime", "popupOpenUntil"], (res) => {
    popupOpenUntil = res.popupOpenUntil || 0;
    applyEndTime(res.contestEndTime);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.popupOpenUntil) {
      popupOpenUntil = changes.popupOpenUntil.newValue || 0;
      syncOverlayState();
    }
    if (changes.contestEndTime) {
      applyEndTime(changes.contestEndTime.newValue);
    }
  });
})();