(() => {
  const existingHost = document.getElementById("lc-ds-docs-host");
  if (existingHost) existingHost.remove();

  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  const shortcutShort = isMac ? "⌥D" : "Alt+D";
  const shortcutFull = isMac ? "Option + D (⌥D)" : "Alt + D";

  const DOCS_DATA = {
    cpp: [
      {
        name: "vector<T>",
        header: "#include <vector>",
        init: "vector<int> v(n, 0);\nvector<vector<int>> grid(r, vector<int>(c, -1));",
        methods: [
          { sig: "v.push_back(x) / v.emplace_back(x)", desc: "Append to end", time: "O(1) amort" },
          { sig: "v.pop_back()", desc: "Remove last element", time: "O(1)" },
          { sig: "v.size() / v.empty()", desc: "Element count / check empty", time: "O(1)" },
          { sig: "v.front() / v.back()", desc: "Access first / last element", time: "O(1)" },
          { sig: "v.resize(n, val) / v.assign(n, val)", desc: "Resize or overwrite all elements", time: "O(n)" },
          { sig: "sort(v.begin(), v.end())", desc: "Sort ascending (use greater<int>() for desc)", time: "O(n log n)" },
          { sig: "lower_bound(v.begin(), v.end(), x)", desc: "Iterator to first element >= x (sorted)", time: "O(log n)" },
          { sig: "upper_bound(v.begin(), v.end(), x)", desc: "Iterator to first element > x (sorted)", time: "O(log n)" }
        ]
      },
      {
        name: "string",
        header: "#include <string>",
        init: "string s = \"abc\";\nstring sub = s.substr(1, 2); // (startIndex, length)",
        methods: [
          { sig: "s.length() / s.size()", desc: "Number of characters", time: "O(1)" },
          { sig: "s.substr(pos, len)", desc: "Substring starting at pos of length len", time: "O(len)" },
          { sig: "s.find(sub, pos)", desc: "First index of sub >= pos, or string::npos", time: "O(n * m)" },
          { sig: "s.push_back(ch) / s.pop_back()", desc: "Append or remove trailing char", time: "O(1)" },
          { sig: "to_string(num) / stoi(s) / stoll(s)", desc: "Convert int/long long <-> string", time: "O(n)" },
          { sig: "isalpha(c) / isdigit(c) / tolower(c)", desc: "Character classification & case conversion", time: "O(1)" }
        ]
      },
      {
        name: "unordered_map<K, V> & map<K, V>",
        header: "#include <unordered_map> / <map>",
        init: "unordered_map<int, int> mp;\nmap<int, int> orderedMap;",
        methods: [
          { sig: "mp[key] = val", desc: "Insert or update key (inserts default if missing)", time: "O(1) / O(log n)" },
          { sig: "mp.count(key) / mp.find(key) != mp.end()", desc: "Check key existence without inserting", time: "O(1) / O(log n)" },
          { sig: "mp.erase(key)", desc: "Remove entry by key", time: "O(1) / O(log n)" },
          { sig: "for (auto& [k, v] : mp)", desc: "Structured binding iteration", time: "O(n)" },
          { sig: "orderedMap.lower_bound(k)", desc: "Iterator to first key >= k (map only)", time: "O(log n)" },
          { sig: "orderedMap.upper_bound(k)", desc: "Iterator to first key > k (map only)", time: "O(log n)" }
        ]
      },
      {
        name: "set<T> / unordered_set<T> / multiset<T>",
        header: "#include <set> / <unordered_set>",
        init: "unordered_set<int> us;\nset<int> s;\nmultiset<int> ms;",
        methods: [
          { sig: "s.insert(x)", desc: "Insert element", time: "O(log n) / O(1)" },
          { sig: "s.count(x) / s.find(x) != s.end()", desc: "Check membership", time: "O(log n) / O(1)" },
          { sig: "s.erase(x)", desc: "Erase ALL copies of x (in multiset)", time: "O(log n)" },
          { sig: "ms.erase(ms.find(x))", desc: "Erase ONLY ONE copy of x in multiset", time: "O(log n)" },
          { sig: "*s.begin() / *s.rbegin()", desc: "Minimum / Maximum element in ordered set", time: "O(1)" },
          { sig: "s.lower_bound(x) / s.upper_bound(x)", desc: "Iterator to first >= x / > x (ordered only)", time: "O(log n)" }
        ]
      },
      {
        name: "priority_queue (Heap)",
        header: "#include <queue>",
        init: "// Max-Heap (default)\npriority_queue<int> maxH;\n// Min-Heap\npriority_queue<int, vector<int>, greater<int>> minH;\n// Custom Comparator (e.g., min-heap on pair.first)\nauto cmp = [](const pair<int,int>& a, const pair<int,int>& b) {\n  return a.first > b.first; // true means 'a' has lower priority\n};\npriority_queue<pair<int,int>, vector<pair<int,int>>, decltype(cmp)> pq(cmp);",
        methods: [
          { sig: "pq.push(x) / pq.emplace(x)", desc: "Insert element into heap", time: "O(log n)" },
          { sig: "pq.top()", desc: "Peek top (max or min) element", time: "O(1)" },
          { sig: "pq.pop()", desc: "Remove top element (returns void)", time: "O(log n)" },
          { sig: "pq.size() / pq.empty()", desc: "Heap size / check empty", time: "O(1)" }
        ]
      },
      {
        name: "stack<T>, queue<T> & deque<T>",
        header: "#include <stack> / <queue> / <deque>",
        init: "stack<int> st;\nqueue<int> q;\ndeque<int> dq;",
        methods: [
          { sig: "st.push(x) / st.top() / st.pop()", desc: "LIFO stack operations", time: "O(1)" },
          { sig: "q.push(x) / q.front() / q.back() / q.pop()", desc: "FIFO queue operations", time: "O(1)" },
          { sig: "dq.push_front(x) / dq.push_back(x)", desc: "Insert at either end of deque", time: "O(1)" },
          { sig: "dq.pop_front() / dq.pop_back()", desc: "Remove from either end of deque", time: "O(1)" },
          { sig: "dq.front() / dq.back() / dq[i]", desc: "Access ends or random index in deque", time: "O(1)" }
        ]
      },
      {
        name: "Pair & Bit / Math Utilities",
        header: "#include <utility> / <numeric> / <algorithm>",
        init: "pair<int, int> p = {1, 2};\nauto [firstVal, secondVal] = p;",
        methods: [
          { sig: "min({a, b, c}) / max({a, b, c})", desc: "Min or max of multiple values", time: "O(k)" },
          { sig: "gcd(a, b) / lcm(a, b)", desc: "Greatest common divisor / least common multiple", time: "O(log min(a,b))" },
          { sig: "__builtin_popcount(x) / __builtin_popcountll(x)", desc: "Count set bits in 32-bit / 64-bit integer", time: "O(1)" },
          { sig: "accumulate(v.begin(), v.end(), 0LL)", desc: "Sum elements using 64-bit accumulator", time: "O(n)" }
        ]
      }
    ],
    java: [
      {
        name: "ArrayList<T>",
        header: "import java.util.*;",
        init: "List<Integer> list = new ArrayList<>();\nList<List<Integer>> adj = new ArrayList<>();",
        methods: [
          { sig: "list.add(x) / list.add(idx, x)", desc: "Append or insert at index", time: "O(1) / O(n)" },
          { sig: "list.get(idx) / list.set(idx, val)", desc: "Read or overwrite element at index", time: "O(1)" },
          { sig: "list.remove(list.size() - 1)", desc: "Remove last element (pass Integer.valueOf(x) for value)", time: "O(1)" },
          { sig: "list.size() / list.isEmpty()", desc: "Element count / check empty", time: "O(1)" },
          { sig: "Collections.sort(list)", desc: "Sort ascending (Collections.reverseOrder() for desc)", time: "O(n log n)" },
          { sig: "Collections.binarySearch(list, key)", desc: "Index of key, or (-(insertionPoint) - 1)", time: "O(log n)" }
        ]
      },
      {
        name: "String & StringBuilder",
        header: "java.lang (built-in)",
        init: "String s = \"abcdef\";\nStringBuilder sb = new StringBuilder();",
        methods: [
          { sig: "s.length() / s.charAt(i)", desc: "String length / character at index i", time: "O(1)" },
          { sig: "s.substring(start, end)", desc: "Substring from start (inclusive) to end (exclusive)", time: "O(n)" },
          { sig: "s.indexOf(sub) / s.toCharArray()", desc: "First index of substring / convert to char[]", time: "O(n)" },
          { sig: "Integer.parseInt(s) / Long.parseLong(s)", desc: "Parse string to primitive int / long", time: "O(n)" },
          { sig: "sb.append(x) / sb.deleteCharAt(i)", desc: "Mutable append / remove char at index", time: "O(1) / O(n)" },
          { sig: "sb.reverse().toString()", desc: "Reverse mutable buffer and convert to String", time: "O(n)" }
        ]
      },
      {
        name: "HashMap<K, V> & TreeMap<K, V>",
        header: "import java.util.*;",
        init: "Map<Integer, Integer> map = new HashMap<>();\nTreeMap<Integer, Integer> treeMap = new TreeMap<>();",
        methods: [
          { sig: "map.put(k, v) / map.get(k)", desc: "Insert/update or fetch value (null if absent)", time: "O(1) / O(log n)" },
          { sig: "map.getOrDefault(k, 0)", desc: "Return mapped value or fallback default", time: "O(1) / O(log n)" },
          { sig: "map.containsKey(k) / map.remove(k)", desc: "Check key presence / delete key", time: "O(1) / O(log n)" },
          { sig: "map.computeIfAbsent(k, x -> new ArrayList<>())", desc: "Initialize collection if key missing", time: "O(1) / O(log n)" },
          { sig: "for (Map.Entry<K, V> e : map.entrySet())", desc: "Iterate entries via e.getKey() & e.getValue()", time: "O(n)" },
          { sig: "treeMap.floorKey(k) / treeMap.ceilingKey(k)", desc: "Greatest key <= k / smallest key >= k", time: "O(log n)" },
          { sig: "treeMap.lowerKey(k) / treeMap.higherKey(k)", desc: "Greatest key < k / smallest key > k", time: "O(log n)" }
        ]
      },
      {
        name: "HashSet<T> & TreeSet<T>",
        header: "import java.util.*;",
        init: "Set<Integer> set = new HashSet<>();\nTreeSet<Integer> treeSet = new TreeSet<>();",
        methods: [
          { sig: "set.add(x) / set.remove(x)", desc: "Add or remove element", time: "O(1) / O(log n)" },
          { sig: "set.contains(x) / set.size()", desc: "Check membership / element count", time: "O(1)" },
          { sig: "treeSet.first() / treeSet.last()", desc: "Minimum / maximum element", time: "O(log n)" },
          { sig: "treeSet.floor(x) / treeSet.ceiling(x)", desc: "Greatest element <= x / smallest >= x", time: "O(log n)" },
          { sig: "treeSet.lower(x) / treeSet.higher(x)", desc: "Greatest element < x / smallest > x", time: "O(log n)" }
        ]
      },
      {
        name: "PriorityQueue<T> (Heap)",
        header: "import java.util.*;",
        init: "// Min-Heap (default)\nPriorityQueue<Integer> minH = new PriorityQueue<>();\n// Max-Heap\nPriorityQueue<Integer> maxH = new PriorityQueue<>(Collections.reverseOrder());\n// Custom Comparator (safe against integer overflow)\nPriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));",
        methods: [
          { sig: "pq.offer(x) / pq.add(x)", desc: "Insert element into heap", time: "O(log n)" },
          { sig: "pq.peek()", desc: "Return head element without removing (null if empty)", time: "O(1)" },
          { sig: "pq.poll()", desc: "Remove and return head element (null if empty)", time: "O(log n)" },
          { sig: "pq.size() / pq.isEmpty()", desc: "Element count / check empty", time: "O(1)" }
        ]
      },
      {
        name: "ArrayDeque<T> (Stack & Queue)",
        header: "import java.util.*;",
        init: "Deque<Integer> stack = new ArrayDeque<>();\nDeque<Integer> queue = new ArrayDeque<>();",
        methods: [
          { sig: "stack.push(x) / stack.pop() / stack.peek()", desc: "LIFO stack operations (faster than java.util.Stack)", time: "O(1)" },
          { sig: "queue.offer(x) / queue.poll() / queue.peek()", desc: "FIFO queue operations", time: "O(1)" },
          { sig: "dq.offerFirst(x) / dq.offerLast(x)", desc: "Insert at front or back", time: "O(1)" },
          { sig: "dq.pollFirst() / dq.pollLast()", desc: "Remove and return front or back", time: "O(1)" },
          { sig: "dq.peekFirst() / dq.peekLast()", desc: "Inspect front or back without removing", time: "O(1)" }
        ]
      },
      {
        name: "Arrays & Bit / Math Utilities",
        header: "import java.util.Arrays;",
        init: "int[] arr = new int[n];\nArrays.fill(arr, -1);",
        methods: [
          { sig: "Arrays.sort(arr)", desc: "Sort primitive array ascending (Dual-Pivot Quicksort)", time: "O(n log n)" },
          { sig: "Arrays.sort(arr2D, (a, b) -> Integer.compare(a[0], b[0]))", desc: "Sort 2D array or Object[] with comparator", time: "O(n log n)" },
          { sig: "Arrays.binarySearch(arr, key)", desc: "Binary search on sorted array", time: "O(log n)" },
          { sig: "Arrays.copyOfRange(arr, from, to)", desc: "Copy slice [from, to) into new array", time: "O(k)" },
          { sig: "Integer.bitCount(x) / Long.bitCount(x)", desc: "Count set bits in int / long", time: "O(1)" }
        ]
      }
    ],
    python: [
      {
        name: "list (Dynamic Array & Stack)",
        header: "built-in",
        init: "arr = [0] * n\ngrid = [[-1] * c for _ in range(r)]  # avoid [[-1]*c]*r shallow copy",
        methods: [
          { sig: "arr.append(x) / arr.pop()", desc: "Push or pop at end (also works as LIFO stack)", time: "O(1) amort" },
          { sig: "arr.pop(i) / arr.insert(i, x)", desc: "Remove or insert at index i", time: "O(n)" },
          { sig: "arr.sort(key=lambda x: (x[0], -x[1]))", desc: "In-place Timsort (use sorted(arr) for new list)", time: "O(n log n)" },
          { sig: "arr[l:r] / arr[::-1]", desc: "Slice [l, r) or reversed copy", time: "O(r - l)" },
          { sig: "enumerate(arr) / zip(a, b)", desc: "Iterate (index, val) pairs or parallel lists", time: "O(1) iter" }
        ]
      },
      {
        name: "str (String)",
        header: "built-in (immutable)",
        init: "s = \"abcdef\"\nchars = list(s)  # mutable char list",
        methods: [
          { sig: "\"\".join(chars)", desc: "Join list of strings in linear time (avoid += in loops)", time: "O(n)" },
          { sig: "s.split() / s.split(\",\")", desc: "Split by whitespace or delimiter", time: "O(n)" },
          { sig: "s.find(sub, start)", desc: "First index of sub >= start, or -1 if absent", time: "O(n * m)" },
          { sig: "ord(ch) / chr(code)", desc: "ASCII/Unicode int <-> character conversion", time: "O(1)" },
          { sig: "ch.isalnum() / ch.isdigit() / ch.isalpha()", desc: "Character type checks", time: "O(1)" }
        ]
      },
      {
        name: "dict, defaultdict & Counter",
        header: "from collections import defaultdict, Counter",
        init: "mp = {}\ngraph = defaultdict(list)\nfreq = Counter(arr)",
        methods: [
          { sig: "mp.get(k, 0) / mp.setdefault(k, [])", desc: "Safe lookup with default / initialize missing key", time: "O(1) avg" },
          { sig: "k in mp / del mp[k] / mp.pop(k, None)", desc: "Check existence or delete key safely", time: "O(1) avg" },
          { sig: "for k, v in mp.items():", desc: "Iterate key-value pairs", time: "O(n)" },
          { sig: "freq.most_common(k)", desc: "Top k (element, count) pairs sorted by frequency", time: "O(n log k)" }
        ]
      },
      {
        name: "set (Hash Set)",
        header: "built-in",
        init: "seen = set()\ns = {1, 2, 3}  # {} creates an empty dict, not set",
        methods: [
          { sig: "s.add(x) / s.discard(x)", desc: "Add element / remove if present (no KeyError)", time: "O(1) avg" },
          { sig: "x in s / len(s)", desc: "Check membership / element count", time: "O(1) avg" },
          { sig: "a & b / a | b / a - b", desc: "Set intersection, union, and difference", time: "O(len)" }
        ]
      },
      {
        name: "heapq (Priority Queue)",
        header: "import heapq",
        init: "# Min-Heap (in-place on a standard list)\nh = []\nheapq.heapify(arr)  # O(n) in-place\n# Max-Heap: push/pop negated values (-x)",
        methods: [
          { sig: "heapq.heappush(h, x)", desc: "Push item onto min-heap", time: "O(log n)" },
          { sig: "heapq.heappop(h)", desc: "Pop and return smallest item (h[0] peeks min)", time: "O(log n)" },
          { sig: "heapq.heappushpop(h, x)", desc: "Push x then pop smallest (faster than push + pop)", time: "O(log n)" },
          { sig: "heapq.nlargest(k, arr) / nsmallest(k, arr)", desc: "Top k largest or smallest elements", time: "O(n log k)" }
        ]
      },
      {
        name: "deque (Double-Ended Queue)",
        header: "from collections import deque",
        init: "q = deque([start])",
        methods: [
          { sig: "q.append(x) / q.appendleft(x)", desc: "Push to right or left end", time: "O(1)" },
          { sig: "q.pop() / q.popleft()", desc: "Pop from right or left end (use popleft for BFS)", time: "O(1)" },
          { sig: "q[0] / q[-1]", desc: "Peek left or right end", time: "O(1)" }
        ]
      },
      {
        name: "bisect & Math / Bit Utilities",
        header: "import bisect, math",
        init: "INF = float(\"inf\")  # or math.inf",
        methods: [
          { sig: "bisect.bisect_left(arr, x)", desc: "First index where arr[i] >= x (C++ lower_bound)", time: "O(log n)" },
          { sig: "bisect.bisect_right(arr, x)", desc: "First index where arr[i] > x (C++ upper_bound)", time: "O(log n)" },
          { sig: "math.gcd(a, b) / math.lcm(a, b)", desc: "Greatest common divisor / least common multiple", time: "O(log min(a,b))" },
          { sig: "math.comb(n, k) / math.perm(n, k)", desc: "nCk combinations / nPk permutations", time: "O(k)" },
          { sig: "x.bit_count() / x.bit_length()", desc: "Count set bits / bit width of integer", time: "O(1)" }
        ]
      }
    ]
  };

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isContestRoute() {
    return window.location.pathname.startsWith("/contest");
  }

  function getMountRoot() {
    return (
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.body ||
      document.documentElement
    );
  }

  const host = document.createElement("div");
  host.id = "lc-ds-docs-host";
  Object.assign(host.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "0",
    height: "0",
    zIndex: "2147483647",
    display: isContestRoute() ? "block" : "none"
  });

  const shadow = host.attachShadow({ mode: "open" });

  shadow.innerHTML = `
    <style>
      * {
        box-sizing: border-box;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .toggle-btn {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 2147483647;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        background: linear-gradient(135deg, #10b981, #059669);
        color: #ffffff;
        border: 1.5px solid #a7f3d0;
        border-radius: 12px;
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.02em;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4), 0 2px 8px rgba(0, 0, 0, 0.5);
        transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
      }
      .toggle-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 28px rgba(16, 185, 129, 0.6), 0 4px 12px rgba(0, 0, 0, 0.55);
      }
      .toggle-btn.hidden {
        opacity: 0;
        pointer-events: none;
      }
      .kbd-hint {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 6px;
        background: rgba(6, 78, 59, 0.55);
        color: #ecfdf5;
        border: 1px solid rgba(167, 243, 208, 0.4);
      }
      .drawer {
        position: fixed;
        top: 0;
        right: 0;
        z-index: 2147483647;
        width: 460px;
        max-width: 92vw;
        height: 100vh;
        background: #0b1120;
        color: #f8fafc;
        border-left: 1px solid #1e293b;
        box-shadow: -8px 0 30px rgba(0, 0, 0, 0.65);
        display: flex;
        flex-direction: column;
        transform: translateX(100%);
        transition: transform 0.2s ease;
      }
      .drawer.open {
        transform: translateX(0);
      }
      .header {
        padding: 14px 16px;
        background: #0f172a;
        border-bottom: 1px solid #1e293b;
      }
      .header-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
      }
      .title {
        font-size: 15px;
        font-weight: 700;
        color: #f8fafc;
      }
      .subtitle {
        font-size: 11px;
        color: #94a3b8;
      }
      .close-btn {
        background: #1e293b;
        color: #cbd5e1;
        border: 1px solid #334155;
        border-radius: 6px;
        width: 28px;
        height: 28px;
        font-size: 16px;
        cursor: pointer;
      }
      .close-btn:hover {
        background: #334155;
        color: #ffffff;
      }
      .controls {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .lang-tabs {
        display: flex;
        background: #1e293b;
        padding: 3px;
        border-radius: 8px;
        flex-shrink: 0;
      }
      .lang-btn {
        padding: 6px 10px;
        font-size: 12px;
        font-weight: 600;
        border: none;
        border-radius: 6px;
        background: transparent;
        color: #94a3b8;
        cursor: pointer;
      }
      .lang-btn.active {
        background: #059669;
        color: #ffffff;
      }
      .search-input {
        flex: 1;
        min-width: 0;
        padding: 6px 10px;
        border-radius: 8px;
        border: 1px solid #334155;
        background: #090d16;
        color: #f8fafc;
        font-size: 12px;
        outline: none;
      }
      .search-input:focus {
        border-color: #10b981;
      }
      .content {
        flex: 1;
        overflow-y: auto;
        padding: 14px 16px 28px;
      }
      .card {
        background: #111827;
        border: 1px solid #1f2937;
        border-radius: 10px;
        padding: 12px;
        margin-bottom: 12px;
      }
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 8px;
        gap: 8px;
      }
      .ds-name {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 13px;
        font-weight: 700;
        color: #34d399;
      }
      .ds-import {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 10px;
        color: #64748b;
      }
      .init-box {
        background: #090d16;
        border: 1px solid #1e293b;
        border-radius: 6px;
        padding: 8px 10px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px;
        line-height: 1.45;
        color: #e2e8f0;
        white-space: pre-wrap;
        margin-bottom: 10px;
      }
      .method-row {
        padding: 6px 0;
        border-top: 1px solid #1e293b;
      }
      .method-row:first-of-type {
        border-top: none;
        padding-top: 0;
      }
      .method-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
      }
      .method-sig {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11.5px;
        font-weight: 600;
        color: #7dd3fc;
        word-break: break-word;
      }
      .method-time {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 10px;
        padding: 2px 6px;
        border-radius: 4px;
        background: #1e293b;
        color: #a7f3d0;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .method-desc {
        font-size: 11.5px;
        color: #94a3b8;
        margin-top: 2px;
      }
      .empty-state {
        text-align: center;
        color: #64748b;
        font-size: 13px;
        margin-top: 40px;
      }
    </style>

    <button id="toggleBtn" type="button" class="toggle-btn" title="Open Syntax Vault (${shortcutFull})">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="16 18 22 12 16 6"></polyline>
        <polyline points="8 6 2 12 8 18"></polyline>
      </svg>
      <span>Syntax Vault</span>
      <span class="kbd-hint">${shortcutShort}</span>
    </button>

    <aside id="drawer" class="drawer" aria-label="Syntax Vault Reference">
      <div class="header">
        <div class="header-top">
          <div>
            <div class="title">Syntax Vault</div>
            <div class="subtitle">Offline STL, Collections &amp; Built-ins &bull; Toggle with ${shortcutFull}</div>
          </div>
          <button id="closeBtn" type="button" class="close-btn" title="Close">&times;</button>
        </div>
        <div class="controls">
          <div class="lang-tabs">
            <button type="button" class="lang-btn active" data-lang="cpp">C++</button>
            <button type="button" class="lang-btn" data-lang="java">Java</button>
            <button type="button" class="lang-btn" data-lang="python">Python</button>
          </div>
          <input
            id="searchInput"
            class="search-input"
            type="text"
            placeholder="Filter (e.g. heap, bisect, floorKey)..."
          />
        </div>
      </div>
      <div id="contentArea" class="content"></div>
    </aside>
  `;

  const toggleBtn = shadow.getElementById("toggleBtn");
  const closeBtn = shadow.getElementById("closeBtn");
  const drawer = shadow.getElementById("drawer");
  const langButtons = shadow.querySelectorAll(".lang-btn");
  const searchInput = shadow.getElementById("searchInput");
  const contentArea = shadow.getElementById("contentArea");

  let activeLang = "cpp";

  function syncMountAndRoute() {
    const onContest = isContestRoute();
    host.style.display = onContest ? "block" : "none";

    if (!onContest) {
      drawer.classList.remove("open");
      toggleBtn.classList.remove("hidden");
      return;
    }

    const root = getMountRoot();
    if (root && host.parentElement !== root) {
      root.appendChild(host);
    }
  }

  function renderDocs() {
    const query = searchInput.value.trim().toLowerCase();
    const sections = DOCS_DATA[activeLang] || [];
    const htmlParts = [];

    for (const sec of sections) {
      const sectionMatches =
        sec.name.toLowerCase().includes(query) ||
        sec.init.toLowerCase().includes(query);

      const matchingMethods = sectionMatches
        ? sec.methods
        : sec.methods.filter(
            (m) =>
              m.sig.toLowerCase().includes(query) ||
              m.desc.toLowerCase().includes(query)
          );

      if (matchingMethods.length === 0) continue;

      const methodsHtml = matchingMethods
        .map(
          (m) => `
          <div class="method-row">
            <div class="method-top">
              <code class="method-sig">${escapeHtml(m.sig)}</code>
              <span class="method-time">${escapeHtml(m.time)}</span>
            </div>
            <div class="method-desc">${escapeHtml(m.desc)}</div>
          </div>
        `
        )
        .join("");

      htmlParts.push(`
        <section class="card">
          <div class="card-header">
            <span class="ds-name">${escapeHtml(sec.name)}</span>
            <span class="ds-import">${escapeHtml(sec.header)}</span>
          </div>
          <pre class="init-box">${escapeHtml(sec.init)}</pre>
          ${methodsHtml}
        </section>
      `);
    }

    contentArea.innerHTML =
      htmlParts.length > 0
        ? htmlParts.join("")
        : `<div class="empty-state">No matching methods for "${escapeHtml(query)}"</div>`;
  }

  function setLanguage(lang) {
    if (!DOCS_DATA[lang]) return;
    activeLang = lang;
    langButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
    renderDocs();

    try {
      chrome.storage?.local?.set({ preferredDocsLang: lang })?.catch(() => {});
    } catch (_) {}
  }

  function toggleDrawer(forceOpen) {
    if (!isContestRoute()) return;
    syncMountAndRoute();
    const willOpen = typeof forceOpen === "boolean" ? forceOpen : !drawer.classList.contains("open");
    drawer.classList.toggle("open", willOpen);
    toggleBtn.classList.toggle("hidden", willOpen);
    if (willOpen) {
      setTimeout(() => searchInput.focus(), 50);
    }
  }

  drawer.addEventListener("click", (e) => e.stopPropagation());
  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDrawer();
  });
  closeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDrawer(false);
  });
  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });
  searchInput.addEventListener("input", renderDocs);

  window.addEventListener("keydown", (e) => {
    if (e.altKey && e.code === "KeyD" && isContestRoute()) {
      e.preventDefault();
      toggleDrawer();
    }
  });

  // Keep Syntax Vault visible inside fullscreen Top Layer and across SPA route changes
  document.addEventListener("fullscreenchange", syncMountAndRoute);
  document.addEventListener("webkitfullscreenchange", syncMountAndRoute);
  window.addEventListener("popstate", syncMountAndRoute);
  setInterval(syncMountAndRoute, 1000);

  syncMountAndRoute();
  renderDocs();

  try {
    chrome.storage?.local?.get("preferredDocsLang", (res) => {
      if (res?.preferredDocsLang && DOCS_DATA[res.preferredDocsLang]) {
        setLanguage(res.preferredDocsLang);
      }
    });
  } catch (_) {}
})();