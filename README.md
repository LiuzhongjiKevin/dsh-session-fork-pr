<div align="center">
  <img src="./icon.svg" width="76" height="76" alt="DSH 会话分支树与对话 PR 图标" />
  <h1>dsh-session-fork-pr（DSH 会话分支树与对话 PR）</h1>
  <p><strong>为 DeepSeek Harness (DSH) 带来类 GitHub 的会话分支树、交互式分支地图与可溯源逐条审阅式对话 PR 工作流</strong></p>
  <p>
    简体中文 · <a href="./README.en.md">English</a> · <a href="#16-秒完整交互演示">16 秒演示</a> · <a href="#为什么选择-dsh-session-fork-pr">方案对比</a> · <a href="#安装指南即插即用">一键安装</a>
  </p>
  <p>
    <a href="https://www.npmjs.com/package/dsh-session-fork-pr"><img src="https://img.shields.io/npm/v/dsh-session-fork-pr?color=blue&label=npm" alt="npm version" /></a>
    <img src="https://img.shields.io/badge/DSH-0.2.2--rc.5%20%7C%200.3.x-6366f1" alt="DSH >=0.2.2-rc.5 <0.4.0" />
    <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT License" />
    <img src="https://img.shields.io/badge/安装方式-免构建即插即用-10b981" alt="免构建即插即用" />
  </p>
</div>

---

> **在主对话里顺手追问几个支线问题，20 轮后上下文彻底跑偏、核心结论淹没在聊天记录里；重开新会话又丢了前面全部共识？**
>
> **`dsh-session-fork-pr` 把 Git 的分支与 Pull Request 带进 DeepSeek Harness**：把支线探索放进子分支并行推进而不污染主线上下文，通过 **交互式分支地图** 一眼掌握多层分叉与跨级合入脉络，再像代码 PR 一样**划选出处、提炼结论、逐条审阅并采纳回任意祖先会话**。

**免构建、即插即用**：内置 Cordis 组合包声明（`dsh.bundle`）、双语元数据（`locale/`）与预构建客户端，无 `prepare` 脚本；通过 npm、GitHub、DSH「发现」或 `.tgz` 安装均**无需 `allowBuilds` 授权**。

## 16 秒完整交互演示

*侧栏多层分支树 → 点击跨级紫色 PR 虚线展开原文出处 → 逐条审阅并采纳 PR #3 → 分支地图实时出现新的合入箭头：*

![DSH Session Fork & PR 实机交互演示](./assets/demo.gif)

## 为什么选择 `dsh-session-fork-pr`？

| 维度 | DSH 原生分叉 | 普通侧栏对话 | `dsh-session-fork-pr` |
| --- | --- | --- | --- |
| **分支结构与可视化** | 平铺列表，多层分叉后难回溯关系 | 多为单层临时侧聊，缺少树状拓扑 | **侧栏无限嵌套分支树 + 交互式分支地图**（蓝线标祖先链、缩放跳转） |
| **跨级合入与脉络** | 仅支持手工复制粘贴回主对话 | 通常只能回传当前直接父会话 | **支持跨多级直接 PR 回任意祖先**，分支地图紫色虚线箭头（`PR #N`）实时可见 |
| **审阅控制与溯源** | 无结论提炼、无审阅队列 | 常见整段摘要注入，难核对细节与修订 | **逐条审阅（采纳 / 修订 / 拒绝 / 替换旧决定）**，每条保留逐字原文出处与轮次 |
| **数据安全与零锁定** | 原生会话存储 | 部分依赖特定格式或需本地构建 | **纯 JSON 状态存储 + 原生 DSH 会话**，卸载零锁定；免 `allowBuilds` 即插即用 |

---

## 0.5.2 实际使用

适配 **DeepSeek Harness `0.3.x`（`0.3.0-rc.4` / `0.3.0`）与 `0.2.2-rc.5`**：补齐 DSH `0.3` 路由 `requestBody: 'buffered'` 声明，放宽 `engines.dsh` 至 `>=0.2.2-rc.5 <0.4.0`，并同步过滤 `origin: 'side'` 侧边会话。

第一次使用时，可以在侧栏输入已有文件夹的完整路径来添加工作区。会话行上的「分支」和「审阅」保持可见；从搜索结果打开会话会回到对话正文。

编辑 PR 时，合入目标和提交按钮固定在弹窗底部。桌面和窄屏都能边核对结论边选择目标。 [查看 390 像素宽的实测截图](./assets/pr-compose-narrow.jpg)

![桌面端对话 PR 草稿与固定提交栏](./assets/pr-compose-desktop.jpg)

### 下载此版本

在 DSH 的 **插件 → 添加插件** 中输入下载文件的完整路径，安装并启用。 [下载 0.5.2 离线安装包](https://github.com/LiuzhongjiKevin/dsh-session-fork-pr/releases/download/v0.5.2/dsh-session-fork-pr-0.5.2.tgz)

## 分支与审阅

### 1. 交互式分支地图与侧栏会话树
在会话顶部打开 **分支地图**：
- **蓝框与蓝线**：标记当前会话及其祖先路径
- **紫色虚线箭头（`PR #N`）**：标记已采纳的对话 PR（支持跨级直接合入祖先会话）
- 点击节点直接跳转对应对话，支持缩放查看完整未归档会话家族

![分支地图与侧栏会话树](./assets/branch-map-0.5.1.jpg)

### 2. 已采纳 PR 详情与原文出处溯源
点击分支地图上的紫色虚线或 `PR` 编号，即可查看该次已采纳的结论条目，并展开核对合入时保存的原始轮次与逐字引文。

![分支地图已采纳 PR 详情](./assets/branch-map-pr-detail.png)

### 3. 对话 PR 审阅队列与审阅历史
父会话与子会话均支持独立的 **合入请求 / 审阅历史** 面板：逐条核对、修订、拒绝或显式替换先前决定，采纳后在下次自然提问时自动安全投递并记录宿主回执。

![审阅历史中的原文出处与已交付回执](./assets/pr-delivered.jpg)

---

## 安装指南（即插即用）

适配 **DeepSeek Harness 桌面版 / Web 版 `0.2.2-rc.5` 与 `0.3.x`**（`engines.dsh: >=0.2.2-rc.5 <0.4.0`）。

### 方式一：直接让你的 Agent 帮你装（复制即用）

直接把下面这句话复制发给 DSH / Claude Code / Codex 等任意 Agent 即可：

```text
请帮我从 GitHub Release v0.5.2 安装 LiuzhongjiKevin/dsh-session-fork-pr 的 .tgz 文件，使用我当前的 DSH profile（桌面版为 desktop，Web 版为 web），并核对安装后的版本。
```

### 方式二：安装 npm 当前发布版

**桌面端界面安装：**
1. 在 DSH 打开 **插件 → 添加插件**。
2. 直接输入包名：
   ```text
   dsh-session-fork-pr
   ```
3. 点击 **安装 → 立即启用**。若提示重启，退出并重新打开 DSH 即可。

**CLI 命令行安装：**
```powershell
# 桌面版 profile
dsh plugin --profile desktop add dsh-session-fork-pr

# Web 版 profile
dsh plugin --profile web add dsh-session-fork-pr
```

### 方式三：通过 GitHub 直接安装（同样免构建授权）
```powershell
dsh plugin --profile desktop add github:LiuzhongjiKevin/dsh-session-fork-pr
```

### 方式四：通过 DSH「发现」索引或社区插件市场搜索安装
- **社区市场（`dsh-1024store` / `dsh-market`）**：在插件市场内直接搜索 `dsh-session-fork-pr` 安装启用。
- **DSH 官方自定义插件索引（发现）**：在 **插件 → 实验性插件** 中开启 **自定义插件索引**，添加索引 URL 后搜索 `会话分支树与对话 PR` 或 `dsh-session-fork-pr` 一键安装。

### 方式五：离线 `.tgz` 压缩包安装（GitHub Releases）
1. 从 [v0.5.2 Release](https://github.com/LiuzhongjiKevin/dsh-session-fork-pr/releases/tag/v0.5.2) 下载 `dsh-session-fork-pr-0.5.2.tgz`，保留压缩格式。
2. 在 DSH 打开 **插件 → 添加插件**，粘贴文件的完整绝对路径，点击 **安装 → 立即启用**；或完全退出桌面版后执行：
   ```powershell
   dsh plugin --profile desktop add ./dsh-session-fork-pr-0.5.2.tgz
   ```

---

## 使用说明

### 分支地图（v0.5.0 新增）
- 在会话顶部点击 **分支地图** 切换视图，点击任意节点直接进入对应会话。
- 蓝框标记当前会话，蓝线标出其祖先路径；紫色虚线箭头指向采纳结论的目标会话（支持跨级合入）。
- 点击紫色虚线或 PR 编号可查看已采纳条目，并展开当时保存的原文出处；地图展示当前相连的所有未归档会话。

### 会话分支树与搜索
- 首次使用且工作区为空时，可在侧栏输入已有文件夹的完整路径，点击 **添加工作区** 后开始对话。
- 会话行常驻 **分支** 和 **审阅**（子分支显示 **PR**）。从搜索结果打开会话会直接回到对话视图。
- 右键会话选择 **分叉会话**，或点击某轮回复下方的 **在新对话中分支**，新分支会自动挂在来源会话下并支持无限嵌套。
- 点击会话行的 **分支** 时，命名框会紧跟该行出现，默认选中「分支 · 父会话名称」；按 `Enter` 确认，直接输入替换，按 `Esc` 取消。
- 每行右侧显示当前轮次（含分叉继承历史）；父行左侧 `+ / −` 原地展开收起，右侧蓝色 fork 图标与会话名等高；新建分支自动展开父行。
- 点击工作区标题旁放大镜可检索标题、工作区、会话 ID（开启正文索引时也可搜消息），打开结果自动展开祖先并定位。
- 支持右键/省略号菜单原生归档、工作区筛选已归档会话，以及通过 **⋯** 切换原生工作区管理器并返回分支树。

### 三种对话 PR 合入方式
1. **单条回复快捷合入**：在子会话回答下方点击 **合入上级会话**，弹窗展开核对当轮提问与回答，选定目标祖先并 **确认提交**，DSH 提炼一条结论合入（同一条回答合入同一目标去重）。
2. **自定义 PR（默认）**：点击侧栏子会话行的 **PR**，搜索并勾选多轮，或展开某轮划选原文点击 **引用所选文字** 缩小引用范围；支持 **生成结论**（按观点提炼）或 **总结为一条结论**，核对出处后 **提交 PR** 或直接 **审阅并合入**。
3. **整段交给 DSH**：讨论收敛时切换至 **整段交给 DSH**，DSH 阅读全部轮次，仅提炼新增明确结论及出处（自动跳过背景材料、未决问题与已处理项）。

### 审阅、替换决定与安全投递
- 根会话行点击 **审阅**（子会话在 **PR → 合入请求** 中查看），可查看待审队列与 **审阅历史**，逐项核对、修订、拒绝、关联或替换目标会话中仍有效的先前决定。
- 勾选条目点击 **合入所选结论** 后，父会话在下次自然提问时收到已采纳结论与适用条件，并在宿主会话记录中核验投递编号（显示 **已交付**）。
- 停用或卸载插件后，原有分支仍是普通 DSH 会话，分支关系与 PR 记录保存在 `$DSH_HOME/storages/conversation-pr/state.json`，零锁定、随时可恢复。

---

## 本地测试

0.5.2 的 16 项自动化测试覆盖宿主路由注册、侧栏交互、分支关系、PR 审阅和投递。另在 DSH `0.3.0-rc.4` 使用本地固定模型回复实测了分支树、分支地图、单条/自定义/整段合入及父会话下一轮「已交付」回执。

```bash
npm ci
npm test
```

## 参考与致谢

- [DSH 官方组合包文档](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/docs/user/develop/basic/publish.zh.md) · [官方插件索引文档](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/docs/user/guide/plugin-market.zh.md) · [官方插件管理界面](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/packages/client/ui-plugin-manager/README.zh.md)
- 交互参考 [dsh-sidechat-plugin](https://github.com/daodishisha28/dsh-sidechat-plugin) 的引用与提炼，以及 [dsh-session-git](https://github.com/golemkit/dsh-session-git) 的下一轮投递。本插件独立实现。

## License

[MIT](./LICENSE)
