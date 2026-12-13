# LeetCode Contest Lock + Syntax Vault

![Manifest V3](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-blue?style=flat-square)
![Languages](https://img.shields.io/badge/Syntax%20Vault-C%2B%2B%20%7C%20Java%20%7C%20Python-emerald?style=flat-square)
![Offline Ready](https://img.shields.io/badge/Reference%20Drawer-100%25%20Offline-orange?style=flat-square)

A Chromium browser extension that locks your browser into a distraction-free **90-minute LeetCode contest environment**—blocking tab switching, AI assistants, and search engines—while giving you an offline **Syntax Vault** drawer for C++, Java, and Python standard library lookups.

---

## Why I Built This
During 90-minute competitive programming contests, having AI chatbots and search tabs one shortcut away makes it too easy to look up solutions instead of working through a problem independently. At the same time, locking down the browser shouldn't punish you for forgetting a standard library method signature—something an interviewer would happily tell you in a real technical interview.

This extension solves both problems:
1. **Strict 90-Minute Focus Lock:** Blocks new tabs, restricts navigation away from `leetcode.com/contest/*`, blocks AI tools and search pages at the network layer, and enforces fullscreen mode.
2. **Offline Syntax Vault (`Option + D` / `Alt + D`):** An isolated, searchable reference drawer injected into the contest page containing initialization patterns, method signatures, and Big-O complexities for **C++ STL**, **Java Collections**, and **Python**—with zero problem hints or external network requests.

---

## Visual Walkthrough

### 1. Contest Lobby & Quick Access
Open `leetcode.com/contest/` and access **Syntax Vault** anytime from the bottom-right corner. Once locked, stay inside `/contest/`—navigating away to `Problems` or `Discuss` is blocked.

![Contest Lobby and Syntax Vault Button](assets/contest-lobby.png)

### 2. Starting the 90-Minute Lockdown
Click the extension icon in your toolbar and press **Start 90-Min Lock**. The target end timestamp is persisted in `chrome.storage.local`, so refreshing the page or restarting your browser will never reset the timer.

![Starting the 90-Minute Contest Lock](assets/start-lock.png)

### 3. Using the Offline Syntax Vault
Press **`Option + D`** (macOS) or **`Alt + D`** (Windows/Linux) to slide open **Syntax Vault** without leaving fullscreen. Filter methods in real time across C++, Java, and Python, and close the drawer using the **`×`** button (or shortcut) instead of `Esc`.

![Offline Syntax Vault Drawer](assets/syntax-vault.png)

---

## Key Features
- **Persistent 90-Minute Timer:** Calculates remaining time from a stored `contestEndTime` timestamp paired with a background `chrome.alarms` schedule.
- **Tab Jail & Anti-Tamper Guard:** Intercepts `chrome.tabs.onCreated` and `chrome.tabs.onUpdated` to close unauthorized tabs and block `chrome://extensions` while a contest is active.
- **Network-Layer AI & Search Blocker:** Dynamically activates `declarativeNetRequest` rules during contests to block `chatgpt.com`, `openai.com`, `claude.ai`, `gemini.google.com`, `perplexity.ai`, `copilot.microsoft.com`, `chat.deepseek.com`, and Google Search across pages, frames, and background requests.
- **Fullscreen & Focus-Loss Overlay:** Covers the contest page with a live countdown blocker and logs focus breaks if you press `Esc` or switch windows (`Cmd+Tab` / `Alt+Tab`).
- **Isolated Shadow DOM Syntax Vault:** Zero CSS conflicts with LeetCode, instant keyword filtering, and persistent language selection.
- **Friction-Based Emergency Exit:** Built-in 15-second cooldown and confirmation phrase (`I forfeit this contest`) inside the popup so you can safely unlock your browser in a real emergency without giving in to a 5-second impulse.

---

## Supported Browsers
This extension is built on **Chromium Manifest V3** and works on desktop Chromium-based browsers:

| Browser | Status | Extensions Page |
| :--- | :--- | :--- |
| **Google Chrome** (Desktop) | Supported | `chrome://extensions` |
| **Brave** (Desktop) | Supported | `brave://extensions` |
| **Microsoft Edge** (Desktop) | Supported | `edge://extensions` |
| **Arc / Opera / Vivaldi** (Desktop) | Supported | `arc://extensions` / `opera://extensions` / `vivaldi://extensions` |
| **Firefox & Safari** | Not Supported | Uses different extension APIs / Xcode packaging |
| **Mobile Browsers (Android / iOS)** | Not Supported | Unpacked extensions are desktop-only |

---

## 🎯 Target Audience & Philosophy

**LeetCode Contest Lock** is built for **competitive programmers and learners who genuinely want to improve**—not as an unbreakable anti-cheat cage.

* **Who this is for:** Students and developers preparing for LeetCode Weekly/Biweekly contests, OAs, and technical interviews who want to simulate real exam pressure and break muscle-memory distractions (like hitting `Cmd + T` when stuck or drifting onto AI chatbots).
* **Self-discipline over DRM:** Anyone determined to cheat can always pick up a phone or find a workaround. Instead of fighting the browser, this extension uses **intentional friction**—a 90-minute tab jail, fullscreen focus tracking, a 15-second emergency cooldown, and a typed `I forfeit this contest` confirmation—to help committed coders train honestly, paired with an offline **Syntax Vault** (`Cmd/Ctrl + D`) so you never need to leave the tab just to check C++ STL or Java syntax.

## ⚠️ Scope & Known Limitations

* **External Desktop Apps & Built-in Chrome Side Panel:** Because Chrome isolates native browser UI and OS-level applications from extensions for security, this extension does **not** block standalone desktop apps (such as a separate Gemini or ChatGPT desktop app) or prevent Chrome's built-in **Gemini in Chrome** side panel from sliding open.
* **Focus-Loss Accountability:** While external apps or native browser panels cannot be blocked at the network level, clicking into them immediately shifts focus away from the contest window, triggering the **Window Focus Lost** overlay and incrementing your focus-break counter

---

## Installation (Developer Mode)
1. Download the latest `.zip` from the [**Releases**](https://github.com/rajpurohitkunal-singh/leetcode-contest-lock/releases) tab and extract it—or clone the repository:
   ```bash
   git clone https://github.com/rajpurohitkunal-singh/leetcode-contest-lock.git
   ```
2. Open your Chromium browser and navigate to `chrome://extensions` (or `brave://extensions` / `edge://extensions`).
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** and select the extracted `leetcode-contest-lock` folder.
5. Pin **LeetCode Contest Lock** to your browser toolbar.

---

## Emergency Exit & Uninstalling
- **Unlock Mid-Contest:** Click the extension icon in your toolbar → click **Emergency Exit** at the bottom → wait out the 15-second cooldown and type `I forfeit this contest` to lift all restrictions immediately.
- **Uninstall:** Once unlocked, open `chrome://extensions` and click **Remove** on the **LeetCode Contest Lock** card.
