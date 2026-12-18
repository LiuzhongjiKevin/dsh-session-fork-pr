<div align="center">
  <img src="./icon.svg" width="76" height="76" alt="DSH Session Fork & PR icon" />
  <h1>dsh-session-fork-pr</h1>
  <p><strong>GitHub-style Session Fork Tree, Interactive Branch Map & Quote-Backed Conversation PR Workflow for DeepSeek Harness (DSH)</strong></p>
  <p>
    <a href="./README.md">简体中文</a> · English · <a href="#live-demo-16s">16s Demo</a> · <a href="#why-dsh-session-fork-pr">Comparison</a> · <a href="#installation-plug-and-play">Quick Install</a>
  </p>
  <p>
    <a href="https://www.npmjs.com/package/dsh-session-fork-pr"><img src="https://img.shields.io/npm/v/dsh-session-fork-pr?color=blue&label=npm" alt="npm version" /></a>
    <img src="https://img.shields.io/badge/DSH-0.2.2--rc.5%20%7C%200.3.x-6366f1" alt="DSH >=0.2.2-rc.5 <0.4.0" />
    <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT License" />
    <img src="https://img.shields.io/badge/install-plug--and--play-10b981" alt="Zero-build plug-and-play" />
  </p>
</div>

---

> **Ask "just one quick side question" inside a long technical thread—and 20 turns later your main context is polluted, key decisions are buried, and starting fresh means losing all prior alignment?**
>
> **`dsh-session-fork-pr` brings Git-style branching & Pull Requests to DeepSeek Harness**: explore side quests in parallel forked sessions without touching your main thread, visualize multi-level lineage in an **interactive Branch Map**, and merge back **only reviewed, quote-backed conclusions** to any ancestor session.

**Zero build step required.** Ships pre-built ESM code with a Cordis bundle patch (`dsh.bundle`), bilingual metadata (`locale/`), and no `prepare` script—installs directly from npm, GitHub, DSH Discover, or `.tgz` without requiring `allowBuilds`.

## Live Demo (16s)

*Nested fork tree → click cross-level purple PR arrow to inspect verbatim quote provenance → review & accept pending PR #3 → Branch Map updates live:*

![DSH Session Fork & PR Interactive Demo](./assets/demo.gif)

## Why `dsh-session-fork-pr`?

| Dimension | Native DSH Fork | Generic Side-Chat | `dsh-session-fork-pr` |
| --- | --- | --- | --- |
| **Branch Tree & Map** | Flat session list; deep forks are hard to trace | Usually single-level scratchpad without tree topology | **Unlimited nested fork tree + Interactive Branch Map** (blue ancestor chain, zoom & jump) |
| **Cross-Level PRs** | Manual copy-paste back to main thread | Typically limited to direct parent write-back | **Cross-level PRs to any ancestor**, visualized live as clickable **purple dashed arrows (`PR #N`)** |
| **Review & Provenance** | No distillation or review queue | Whole-block summaries; hard to verify or revise | **Item-by-item review (accept / edit / reject / supersede)** with preserved verbatim quote provenance |
| **Storage & Lock-In** | Native DSH sessions | May require build steps or custom thread formats | **Plain JSON state + native DSH sessions** (zero lock-in on uninstall); zero-build plug-and-play |

---

## Using 0.5.2

Compatible with **DeepSeek Harness `0.3.x` (`0.3.0-rc.4` / `0.3.0`) and `0.2.2-rc.5`**: declares `requestBody: 'buffered'` on the plugin's `POST` fetch route for DSH `0.3`, widens `engines.dsh` to `>=0.2.2-rc.5 <0.4.0`, and filters `origin: 'side'` sessions from the fork tree.

Add an existing folder from the sidebar to start your first workspace. Branch and review actions stay visible on each session row. Opening a search result takes you directly to the conversation.

The merge target and submit buttons stay at the bottom of the PR dialog as you edit. [See the 390-pixel layout](./assets/pr-compose-narrow.jpg)

![Desktop PR draft with its target and submit controls visible](./assets/pr-compose-desktop.jpg)

### Download this version

In DSH, open **Plugins → Add Plugin**, enter the full path to the downloaded file, and enable the plugin. [Download the 0.5.2 offline package](https://github.com/LiuzhongjiKevin/dsh-session-fork-pr/releases/download/v0.5.2/dsh-session-fork-pr-0.5.2.tgz)

## Branches and review

### 1. Interactive Branch Map & Session Fork Tree
Open **Branch Map (`分支地图`)** from the conversation header to see the entire active fork family at a glance:
- **Blue box & blue path**: current session and its ancestor lineage
- **Purple dashed arrows (`PR #N`)**: accepted cross-level or parent-level Conversation PRs
- Click any node to jump straight to that session; zoom in/out freely

![Interactive Branch Map and Session Fork Tree](./assets/branch-map-0.5.1.jpg)

### 2. Accepted PR Provenance & Quote Inspection
Click any purple dashed merge line or PR badge on the Branch Map to inspect the accepted conclusions and expand the exact original turn & quoted text preserved at merge time.

![Branch Map Accepted PR Detail](./assets/branch-map-pr-detail.png)

### 3. Conversation PR Review Queue & History
Parent sessions get a dedicated **Review Queue & History (`合入请求` / `审阅历史`)** where you can inspect, edit, reject, link, or explicitly supersede prior accepted decisions before delivering them on the parent's next natural turn.

![Review history with the original quote and confirmed delivery receipt](./assets/pr-delivered.jpg)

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

Supports **DeepSeek Harness Desktop & Web `0.2.2-rc.5` & `0.3.x`** (`engines.dsh: >=0.2.2-rc.5 <0.4.0`). The 0.5.2 end-to-end check verified DSH `0.3.0-rc.4`.

### Option 1: Let Your AI Agent Install It (Copy & Paste)

Send this one-line prompt to your DSH / Claude Code / Codex agent:

```text
Install the .tgz from GitHub Release v0.5.2 of LiuzhongjiKevin/dsh-session-fork-pr in my active DSH profile (desktop or web), then verify the installed version.
```

### Option 2: Install the current npm release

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
1. Download `dsh-session-fork-pr-0.5.2.tgz` from [Release v0.5.2](https://github.com/LiuzhongjiKevin/dsh-session-fork-pr/releases/tag/v0.5.2) and keep the archive compressed.
2. In DSH Desktop, open **Plugins → Add Plugin**, paste the full file path, and click **Install → Enable**.
   Or via CLI:
   ```powershell
   dsh plugin --profile desktop add ./dsh-session-fork-pr-0.5.2.tgz
   ```

---

## Development & Tests

The 0.5.2 suite includes 16 tests covering host route registration, sidebar interactions, branch lineage, PR review, and delivery. A separate DSH `0.3.0-rc.4` run used deterministic local model replies to exercise the fork tree, branch map, single-reply, custom, and whole-branch merges, then verified the delivery receipt after the next parent-session prompt.

```bash
npm ci
npm test
```

No build step is required; all host and client modules are pure ESM JavaScript validated by Node's built-in test runner (`node --test test/*.test.mjs`).

---

## Acknowledgements

- Official [DSH Bundle Publishing Guide](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/docs/user/develop/basic/publish.md) & [Plugin Market Index Docs](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/docs/user/guide/plugin-market.md)
- Interaction design inspired by [dsh-sidechat-plugin](https://github.com/daodishisha28/dsh-sidechat-plugin) (quote distillation) and [dsh-session-git](https://github.com/golemkit/dsh-session-git) (next-turn delivery). Implemented independently.

## License

[MIT](./LICENSE)
