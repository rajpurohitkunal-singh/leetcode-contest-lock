function markPopupOpen() {
  chrome.storage.local.set({ popupOpenUntil: Date.now() + 1000 }).catch(() => {});
}

markPopupOpen();
const popupHeartbeat = setInterval(markPopupOpen, 300);

window.addEventListener("pagehide", () => {
  clearInterval(popupHeartbeat);
  chrome.storage.local.remove("popupOpenUntil").catch(() => {});
});
const CONTEST_DURATION_MS = 90 * 60 * 1000; // 90 minutes
const EMERGENCY_COOLDOWN_MS = 15 * 1000;   // 15-second anti-impulse delay
const UNLOCK_PHRASE = "I forfeit this contest";

const statusBadge = document.getElementById("statusBadge");
const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startBtn");
const emergencyToggle = document.getElementById("emergencyToggle");
const emergencyPanel = document.getElementById("emergencyPanel");
const forfeitInput = document.getElementById("forfeitInput");
const confirmUnlockBtn = document.getElementById("confirmUnlockBtn");

let mainIntervalId = null;
let cooldownIntervalId = null;
let cooldownEndTime = 0;

function formatTime(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

function resetEmergencyPanel() {
  clearInterval(cooldownIntervalId);
  emergencyPanel.classList.remove("open");
  forfeitInput.value = "";
  confirmUnlockBtn.disabled = true;
  confirmUnlockBtn.textContent = "Wait 15s...";
}

function setUnlockedUI() {
  clearInterval(mainIntervalId);
  resetEmergencyPanel();
  statusBadge.textContent = "Unlocked";
  statusBadge.classList.remove("active");
  timerDisplay.textContent = formatTime(CONTEST_DURATION_MS);
  startBtn.disabled = false;
  startBtn.textContent = "Start 90-Min Lock";
  emergencyToggle.style.display = "none";
}

function startCountdown(endTime) {
  statusBadge.textContent = "Contest Locked";
  statusBadge.classList.add("active");
  startBtn.disabled = true;
  startBtn.textContent = "Lock Active";
  emergencyToggle.style.display = "inline-block";

  const updateTick = async () => {
    const remaining = endTime - Date.now();
    if (remaining <= 0) {
      await chrome.storage.local.remove("contestEndTime");
      setUnlockedUI();
      return;
    }
    timerDisplay.textContent = formatTime(remaining);
  };

  clearInterval(mainIntervalId);
  updateTick();
  mainIntervalId = setInterval(updateTick, 250);
}

function updateEmergencyButtonState() {
  const remainingSec = Math.max(0, Math.ceil((cooldownEndTime - Date.now()) / 1000));
  const phraseMatches = forfeitInput.value.trim() === UNLOCK_PHRASE;

  if (remainingSec > 0) {
    confirmUnlockBtn.disabled = true;
    confirmUnlockBtn.textContent = `Wait ${remainingSec}s...`;
  } else if (!phraseMatches) {
    confirmUnlockBtn.disabled = true;
    confirmUnlockBtn.textContent = "Type exact phrase above";
  } else {
    confirmUnlockBtn.disabled = false;
    confirmUnlockBtn.textContent = "Confirm Emergency Unlock";
  }
}

emergencyToggle.addEventListener("click", () => {
  const isOpening = !emergencyPanel.classList.contains("open");
  if (!isOpening) {
    resetEmergencyPanel();
    return;
  }

  emergencyPanel.classList.add("open");
  cooldownEndTime = Date.now() + EMERGENCY_COOLDOWN_MS;
  forfeitInput.focus();
  updateEmergencyButtonState();

  clearInterval(cooldownIntervalId);
  cooldownIntervalId = setInterval(updateEmergencyButtonState, 250);
});

forfeitInput.addEventListener("input", updateEmergencyButtonState);

confirmUnlockBtn.addEventListener("click", async () => {
  if (Date.now() < cooldownEndTime || forfeitInput.value.trim() !== UNLOCK_PHRASE) {
    return;
  }
  await chrome.storage.local.remove("contestEndTime");
  setUnlockedUI();
});

async function initPopup() {
  const { contestEndTime } = await chrome.storage.local.get("contestEndTime");

  if (contestEndTime && contestEndTime > Date.now()) {
    startCountdown(contestEndTime);
  } else {
    if (contestEndTime) {
      await chrome.storage.local.remove("contestEndTime");
    }
    setUnlockedUI();
  }
}

// Inside your Start 90-Min Lock click handler in popup.js:
startBtn.addEventListener("click", async () => {
  const endTime = Date.now() + 90 * 60 * 1000;
  await chrome.storage.local.set({ contestEndTime: endTime });

  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const isContestUrl = activeTab?.url?.startsWith("https://leetcode.com/contest");

  if (!isContestUrl) {
    // Check if a LeetCode contest tab is already open in this window
    const contestTabs = await chrome.tabs.query({
      currentWindow: true,
      url: "https://leetcode.com/contest/*"
    });

    if (contestTabs.length > 0) {
      await chrome.tabs.update(contestTabs[0].id, { active: true });
    } else if (activeTab?.id) {
      await chrome.tabs.update(activeTab.id, { url: "https://leetcode.com/contest/" });
    } else {
      await chrome.tabs.create({ url: "https://leetcode.com/contest/" });
    }
  }

  window.close();
});

initPopup();