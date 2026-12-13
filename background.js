const CONTEST_LOBBY_URL = "https://leetcode.com/contest/";
const RULESET_ID = "ai_blocker";
const ALLOWED_URL_PREFIXES = [
  "https://leetcode.com/contest/",
  "https://leetcode.com/accounts/"
];

function isAllowedUrl(url) {
  if (!url) return false;
  return ALLOWED_URL_PREFIXES.some((prefix) => url.startsWith(prefix));
}

async function setNetworkBlockEnabled(enabled) {
  await chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: enabled ? [RULESET_ID] : [],
    disableRulesetIds: enabled ? [] : [RULESET_ID]
  }).catch(() => {});
}

async function isLockActive() {
  const { contestEndTime } = await chrome.storage.local.get("contestEndTime");
  if (!contestEndTime) return false;

  if (contestEndTime <= Date.now()) {
    await chrome.storage.local.remove("contestEndTime");
    await setNetworkBlockEnabled(false);
    return false;
  }

  return true;
}

async function enforceSingleContestTab(tab) {
  if (!(await isLockActive())) return;

  const targetUrl = tab.pendingUrl || tab.url || "";
  if (!targetUrl) return;

  if (!isAllowedUrl(targetUrl)) {
    const allTabs = await chrome.tabs.query({});
    if (allTabs.length <= 1) {
      chrome.tabs.update(tab.id, { url: CONTEST_LOBBY_URL }).catch(() => {});
    } else {
      chrome.tabs.remove(tab.id).catch(() => {});
    }
  }
}

async function sweepExistingTabs() {
  if (!(await isLockActive())) return;

  const allTabs = await chrome.tabs.query({});
  if (allTabs.length === 0) return;

  const contestTabs = allTabs.filter((t) => isAllowedUrl(t.pendingUrl || t.url || ""));

  if (contestTabs.length === 0) {
    const [keeperTab, ...extraTabs] = allTabs;
    await chrome.tabs.update(keeperTab.id, { url: CONTEST_LOBBY_URL, active: true }).catch(() => {});
    for (const tab of extraTabs) {
      chrome.tabs.remove(tab.id).catch(() => {});
    }
  } else {
    const keeperId = contestTabs[0].id;
    await chrome.tabs.update(keeperId, { active: true }).catch(() => {});
    for (const tab of allTabs) {
      const targetUrl = tab.pendingUrl || tab.url || "";
      if (tab.id !== keeperId && !isAllowedUrl(targetUrl)) {
        chrome.tabs.remove(tab.id).catch(() => {});
      }
    }
  }
}

chrome.tabs.onCreated.addListener((tab) => {
  enforceSingleContestTab(tab);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url || changeInfo.status === "loading") {
    enforceSingleContestTab(tab);
  }
});

// Enable network rules + schedule exact unlock alarm when contest starts
chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== "local" || !changes.contestEndTime) return;

  const newEndTime = changes.contestEndTime.newValue;
  if (newEndTime && newEndTime > Date.now()) {
    await setNetworkBlockEnabled(true);
    await chrome.alarms.create("contestEnd", { when: newEndTime });
    sweepExistingTabs();
  } else {
    await setNetworkBlockEnabled(false);
    await chrome.alarms.clear("contestEnd");
  }
});

// Automatically lift network blocks when the contest timer finishes
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "contestEnd") {
    await chrome.storage.local.remove("contestEndTime");
    await setNetworkBlockEnabled(false);
  }
});

chrome.runtime.onStartup.addListener(async () => {
  const active = await isLockActive();
  await setNetworkBlockEnabled(active);
  if (active) sweepExistingTabs();
});