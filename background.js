const CONTEST_HOME = "https://leetcode.com/contest/";
const RULESET_ID = "ai_blocker";

async function isLockActive() {
  try {
    const { contestEndTime } = await chrome.storage.local.get("contestEndTime");
    return Number(contestEndTime || 0) > Date.now();
  } catch (_) {
    return false;
  }
}

async function ensureScriptsInjected() {
  try {
    const lcTabs = await chrome.tabs.query({ url: "https://leetcode.com/*" });
    for (const tab of lcTabs) {
      if (!tab.id) continue;
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["ds-docs.js"]
      }).catch(() => {});

      if (tab.url && tab.url.startsWith("https://leetcode.com/contest")) {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ["content.js"]
        }).catch(() => {});
      }
    }
  } catch (_) {}
}

async function syncLockState() {
  const active = await isLockActive();

  try {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds: active ? [RULESET_ID] : [],
      disableRulesetIds: active ? [] : [RULESET_ID]
    });
  } catch (_) {}

  try {
    if (active) {
      const { contestEndTime } = await chrome.storage.local.get("contestEndTime");
      await chrome.alarms.create("contestUnlockAlarm", { when: Number(contestEndTime) });
      await ensureScriptsInjected();
    } else {
      await chrome.alarms.clear("contestUnlockAlarm");
    }
  } catch (_) {}
}

function isAllowedContestUrl(url) {
  if (!url) return true;
  return url.startsWith("https://leetcode.com/contest");
}

chrome.tabs.onCreated.addListener(async (tab) => {
  if (!tab?.id || !(await isLockActive())) return;

  try {
    const contestTabs = await chrome.tabs.query({ url: "https://leetcode.com/contest/*" });

    if (contestTabs.length === 0) {
      await chrome.tabs.update(tab.id, { url: CONTEST_HOME, active: true }).catch(() => {});
      return;
    }

    await chrome.tabs.remove(tab.id).catch(() => {});
    if (contestTabs[0]?.id) {
      await chrome.tabs.update(contestTabs[0].id, { active: true }).catch(() => {});
    }
  } catch (_) {}
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (!changeInfo?.url || !(await isLockActive())) return;

  if (!isAllowedContestUrl(changeInfo.url)) {
    chrome.tabs.update(tabId, { url: CONTEST_HOME }).catch(() => {});
  }
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm?.name === "contestUnlockAlarm") {
    chrome.storage.local.remove("contestEndTime").catch(() => {});
    syncLockState();
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.contestEndTime) {
    syncLockState();
  }
});

chrome.runtime.onInstalled.addListener(() => {
  ensureScriptsInjected();
  syncLockState();
});
chrome.runtime.onStartup.addListener(syncLockState);
syncLockState();