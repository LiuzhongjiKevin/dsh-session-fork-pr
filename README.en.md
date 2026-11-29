<div align="center">
  <img src="./icon.svg" width="76" height="76" alt="DSH Session Fork & PR icon" />
  <h1>dsh-session-fork-pr</h1>
  <p><strong>GitHub-style Session Fork Tree, Interactive Branch Map & Quote-Backed Conversation PR Workflow for DeepSeek Harness (DSH)</strong></p>
  <p>
    <a href="./README.md">简体中文</a> · English
  </p>
  <p>
    <a href="https://www.npmjs.com/package/dsh-session-fork-pr"><img src="https://img.shields.io/npm/v/dsh-session-fork-pr?color=blue&label=npm" alt="npm version" /></a>
    <img src="https://img.shields.io/badge/DSH-%3E%3D0.2.2--rc.5-6366f1" alt="DSH >=0.2.2-rc.5" />
    <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT License" />
    <img src="https://img.shields.io/badge/install-plug--and--play-10b981" alt="Zero-build plug-and-play" />
  </p>
</div>

---

Explore side quests in parallel forked sessions **without polluting your main thread**, visualize multi-level lineage in an **interactive Branch Map**, and merge only **reviewed, quote-backed conclusions** back into any ancestor session via **Conversation Pull Requests**.

> **Zero build step required.** This package ships pre-built ESM code with a Cordis bundle patch (`dsh.bundle`), so it installs directly from GitHub, npm, DSH Discover indexes, or a `.tgz` archive without requiring `allowBuilds`.

## Live Demo (16s)

*Nested fork tree → click cross-level purple PR arrow to inspect verbatim quote provenance → review & accept pending PR #3 → Branch Map updates live:*

![DSH Session Fork & PR Interactive Demo](./assets/demo.gif)

---

## Screenshots (v0.5.0)

### 1. Interactive Branch Map & Session Fork Tree
Open **Branch Map (`分支地图`)** from the conversation header to see the entire active fork family at a glance:
- **Blue box & blue path**: current session and its ancestor lineage
- **Purple dashed arrows (`PR #N`)**: accepted cross-level or parent-level Conversation PRs
- Click any node to jump straight to that session; zoom in/out freely

![Interactive Branch Map and Session Fork Tree](./assets/branch-map.png)

### 2. Accepted PR Provenance & Quote Inspection
Click any purple dashed merge line or PR badge on the Branch Map to inspect the accepted conclusions and expand the exact original turn & quoted text preserved at merge time.

![Branch Map Accepted PR Detail](./assets/branch-map-pr-detail.png)

### 3. Conversation PR Review Queue & History
Parent sessions get a dedicated **Review Queue & History (`合入请求` / `审阅历史`)** where you can inspect, edit, reject, link, or explicitly supersede prior accepted decisions before delivering them on the parent's next natural turn.

![Conversation PR Review Panel](./assets/pr-review.png)

---

## Key Features

- **Nested Session Fork Tree in Sidebar**
  - Fork from the sidebar row, context menu, or any assistant turn (`在新对话中分支`), supporting arbitrary multi-level nesting.
  - Inline rename input on branch creation (`分支 · <parent>`), live turn counter (including inherited history), `+ / −` in-place collapse/expand, workspace search (title, workspace, session ID, and indexed messages), and archive filtering.
- **Interactive Branch Map (`v0.5.0`)**
  - Visualizes the connected non-archived fork family in a dedicated conversation view tab.
  - Highlights current session + ancestor chain in blue, accepted PR merges (including skipped-generation cross-level merges) as clickable purple dashed arrows.
  - Click any merge arrow to view accepted conclusions and expand saved verbatim quotes.
- **Three Ways to Merge Conclusions Back Up**
  1. **One-reply quick merge (`合入上级会话`)**: Click under any assistant answer, preview the Q&A turn, choose an ancestor target, and confirm to distill one conclusion.
  2. **Custom Conversation PR (`自定义 PR`)**: Search & pick specific turns, highlight exact text spans (`引用所选文字`), distill into point-by-point or consolidated conclusions, review drafts with provenance, and submit or review-and-merge immediately.
  3. **Whole-branch distillation (`整段交给 DSH`)**: Once a branch converges, let DSH read the entire thread and extract only newly settled conclusions (skipping background notes, open questions, or already-handled items).
- **Controlled Parent Review & Safe Delivery**
  - Parent/ancestor sessions review proposals item-by-item: **accept, edit, reject, or supersede** an existing active decision.
  - Accepted items are queued and injected into the parent session on the **next natural user prompt**, with verified host delivery receipts (`已交付`).
- **Safe & Reversible Storage**
  - Branches remain ordinary native DSH sessions even if you disable or remove the plugin.
  - Lineage, PRs, and delivery receipts persist cleanly in `$DSH_HOME/storages/conversation-pr/state.json`.

---

## Installation (Plug-and-Play)

Tested on **DeepSeek Harness Desktop & Web `0.2.2-rc.5`** (`engines.dsh: >=0.2.2-rc.5 <0.3.0`).

### Option 1: Let Your AI Agent Install It (Copy & Paste)

Send this one-line prompt to your DSH / Claude Code / Codex agent:

```text
Install the DeepSeek Harness plugin `dsh-session-fork-pr` into my active DSH profile (`desktop` by default, or `web` if I use Web): run `dsh plugin --profile <profile> add dsh-session-fork-pr` (fallback to `github:LiuzhongjiKevin/dsh-session-fork-pr` if npm fails), then tell me if a restart is needed.
```

### Option 2: Install from npm (Recommended — Shortest One-Liner)

**Via DSH Desktop UI:**
1. Open **Plugins → Add Plugin (`插件 → 添加插件`)**.
2. Paste:
   ```text
   dsh-session-fork-pr
   ```
3. Click **Install → Enable immediately** (restart DSH if prompted).

**Via DSH CLI:**
```bash
# For DSH Desktop profile
dsh plugin --profile desktop add dsh-session-fork-pr

# For DSH Web profile
dsh plugin --profile web add dsh-session-fork-pr
```

### Option 3: Install Directly from GitHub (No Build Permission Needed)
```bash
dsh plugin --profile desktop add github:LiuzhongjiKevin/dsh-session-fork-pr
```

### Option 4: Install via Community Marketplaces / DSH Discover
- **In-app `dsh-1024store` / `dsh-market`**: Search `dsh-session-fork-pr` and install with one click.
- **DSH Official Discover Index (`发现`)**: Enable the experimental **Custom Plugin Index (`自定义插件索引`)** bundle, add the index URL, search `Session Fork & PR` or `dsh-session-fork-pr`, and click **Install**.

### Option 5: Offline `.tgz` Tarball (GitHub Releases)
1. Download `dsh-session-fork-pr-0.5.0.tgz` from [Releases](https://github.com/LiuzhongjiKevin/dsh-session-fork-pr/releases) (keep `.tgz` compressed).
2. In DSH Desktop, open **Plugins → Add Plugin**, paste the full file path, and click **Install → Enable**.
   Or via CLI:
   ```powershell
   dsh plugin --profile desktop add ./dsh-session-fork-pr-0.5.0.tgz
   ```

---

## Upgrading from `dsh-conversation-pr`

If you previously installed `dsh-conversation-pr` (`0.1.0` – `0.5.0`):
1. Remove the old package first (`dsh plugin --profile desktop remove dsh-conversation-pr`) so both bundles do not register duplicate UI slots.
2. Install `dsh-session-fork-pr`.
3. Your existing branch relationships, PR history, and delivery receipts stored in `$DSH_HOME/storages/conversation-pr/state.json` are **automatically preserved**.

---

## Development & Tests

```bash
npm test
```

No build step is required; all host and client modules are pure ESM JavaScript validated by Node's built-in test runner (`node --test test/*.test.mjs`).

---

## Acknowledgements

- Official [DSH Bundle Publishing Guide](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/docs/user/develop/basic/publish.md) & [Plugin Market Index Docs](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/docs/user/guide/plugin-market.md)
- Interaction design inspired by [dsh-sidechat-plugin](https://github.com/daodishisha28/dsh-sidechat-plugin) (quote distillation) and [dsh-session-git](https://github.com/golemkit/dsh-session-git) (next-turn delivery). Implemented independently.

## License

[MIT](./LICENSE)
