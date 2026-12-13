const CONTEST_HOME = "https://leetcode.com/contest/";
const RULESET_ID = "ai_blocker";

async function isLockActive() {
  const { contestEndTime } = await chrome.storage.local.get("contestEndTime");
  return Number(contestEndTime || 0) > Date.now();
}

async function syncLockState() {
  const active = await isLockActive();

  try {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds: active ? [RULESET_ID] : [],
      disableRulesetIds: active ? [] : [RULESET_ID]
    });
  } catch (_) {}

  if (active) {
    const { contestEndTime } = await chrome.storage.local.get("contestEndTime");
    chrome.alarms.create("contestUnlockAlarm", { when: Number(contestEndTime) });
  } else {
    chrome.alarms.clear("contestUnlockAlarm");
  }
}

function isAllowedContestUrl(url) {
  if (!url) return true; // Ignore empty transient URLs while a tab is still resolving
  return url.startsWith("https://leetcode.com/contest");
}

// Enforce tab jail when a new tab is opened during an active contest
chrome.tabs.onCreated.addListener(async (tab) => {
  if (!(await isLockActive())) return;

  const contestTabs = await chrome.tabs.query({ url: "https://leetcode.com/contest/*" });

  // If no contest tab is open yet, turn this new tab into the contest tab instead of stranding the user
  if (contestTabs.length === 0 && tab.id) {
    chrome.tabs.update(tab.id, { url: CONTEST_HOME, active: true }).catch(() => {});
    return;
  }

  // Otherwise close the extra tab and focus the active contest tab
  if (tab.id) {
    chrome.tabs.remove(tab.id).catch(() => {});
  }
  if (contestTabs[0]?.id) {
    chrome.tabs.update(contestTabs[0].id, { active: true }).catch(() => {});
  }
});

// Enforce URL restriction on navigation
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (!changeInfo.url) return;
  if (!(await isLockActive())) return;

  if (!isAllowedContestUrl(changeInfo.url)) {
    chrome.tabs.update(tabId, { url: CONTEST_HOME }).catch(() => {});
  }
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "contestUnlockAlarm") {
    chrome.storage.local.remove("contestEndTime");
    syncLockState();
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.contestEndTime) {
    syncLockState();
  }
});

chrome.runtime.onInstalled.addListener(syncLockState);
chrome.runtime.onStartup.addListener(syncLockState);
syncLockState();