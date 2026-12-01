<div align="center">

# `open-product-notes`

**一套自用并开源分享的产品经理视角拆解 Skill 与学习笔记，希望能帮助产品同学、设计师和独立开发者更轻松地看懂优秀开源 AI 项目。**

[![在线阅读笔记](https://img.shields.io/badge/在线笔记-pandaai.me-0f172a?style=for-the-badge)](https://pandaai.me/)
[![已整理项目](https://img.shields.io/badge/拆解笔记-13%20份-fbbf24?style=for-the-badge)](https://pandaai.me/#reports)
[![开源协议](https://img.shields.io/badge/License-MIT-0f766e?style=for-the-badge)](LICENSE)

[在线浏览 (pandaai.me)](https://pandaai.me/) · [English README](README.md) · [安装使用](#快速开始) · [致谢与内容声明](#致谢与内容声明)

</div>

---

## 为什么整理并分享这个仓库？

平时学习 GitHub 上优秀的开源 AI 项目时，作为产品经理经常会遇到两个小困扰：

1. **只看 README 容易偏浅**：能了解定位与卖点，但很难看清真实上手路径、默认配置、异常边界与失败恢复机制；
2. **直接读技术向分析成本偏高**：偏重代码结构与实现细节，需要自己再翻译一遍才能变成原型思路和交互参考。

因此我们打磨了一套平时自己用来读仓库的 **`pm-repo-teardown` Skill**，并顺手把近期学习整理的 **13 份公开拆解笔记**一并分享出来（在线目录见 **[pandaai.me](https://pandaai.me/)**），希望能帮到同样在研究 AI 产品的朋友。水平有限、疏漏难免，非常欢迎提 Issue 勘误或一起完善。

---

## 仓库包含什么？

1. **可复用的 Agent Skill（`skills/pm-repo-teardown/`）**，适配 **Claude Code / OpenAI Codex / Cursor / Antigravity**：
   - **约 65% 产品体验与机制**：端到端用户旅程、核心功能规格梳理、隐性防呆规则与 AI 约束边界；
   - **约 35% 定位与社区观察**：结合公开信息梳理差异化切入点、同类对比与社区真实反馈；
   - **简洁的产品视角 SVG 配图规范**（`references/pm-diagram-system.md`）：画服务蓝图与信息流转，而不是研发类图；
   - **单文件离线可读 HTML**：带左侧吸顶目录、关键词搜索与亮暗切换，方便本地收藏或团队内部分享。
2. **辅助脚本（`scripts/run-codex-teardown.sh`）**：可选的一键单仓或批量整理脚本。
3. **13 份公开学习笔记（`public/reports/` 与 [pandaai.me](https://pandaai.me/)）**：覆盖编程 Agent、Agent 记忆、设计工作流、视觉与视频创作、写作技能等方向。

---

## 已整理的 13 份公开学习笔记

所有笔记均可在 **[https://pandaai.me/](https://pandaai.me/)** 直接在线阅读，也可在本地打开 `public/reports/*.html`：

| # | 项目名称 | 原开源仓库 | 快照星标 | 分类 | 核心产品观察 | 在线笔记 |
|:-:|:---|:---|---:|:---|:---|:---:|
| 1 | **Claude Mem** | `thedotmack/claude-mem` | 121.1k | Agent 基础设施 | 从「事后找记录」变成「自动把上次决定递给下一位助手」 | [阅读](https://pandaai.me/reports/claude-mem.html) |
| 2 | **Impeccable** | `pbakaus/impeccable` | 120.1k | AI 设计与前端 | 把抽象审美拆成 24 个原子设计动作与 62 条确定性检查规则 | [阅读](https://pandaai.me/reports/impeccable.html) |
| 3 | **T3 Code** | `pingdotgg/t3code` | 85.7k | 编程 Agent 工作台 | 专注多 Agent 并行派活、中途热切模型与移动端审批的跨端指挥台 | [阅读](https://pandaai.me/reports/t3code.html) |
| 4 | **CLI-Anything** | `HKUDS/CLI-Anything` | 69.2k | Agent 基础设施 | 把专业软件动作封装成 Agent 可调用命令，并用真实成品做验收 | [阅读](https://pandaai.me/reports/cli-anything.html) |
| 5 | **Multica** | `multica-ai/multica` | 58.7k | 编程 Agent 工作台 | 用单张任务卡承接派工、进展与证据，方便多人团队协同评审 | [阅读](https://pandaai.me/reports/multica.html) |
| 6 | **Khazix Writer** | `KKKKhazix/khazix-skills` | 22.7k | AI 内容与写作 | 人给观点与经历，AI 按 5 种原型与 4 层自检完成长文编辑流程 | [阅读](https://pandaai.me/reports/khazix-writer.html) |
| 7 | **AI Goofish Monitor** | `Usagi-org/ai-goofish-monitor` | 21.4k | 垂直 AI 工具 | 关键词 + AI 双层筛选二手信息，把「没有消息」拆成 8 种可诊断状态 | [阅读](https://pandaai.me/reports/ai-goofish-monitor.html) |
| 8 | **沉浸式翻译** | `immersive-translate/immersive-translate` | 19.9k | 垂直 AI 工具 | 原文留在现场的段落双语对照，并把同一心智延伸到论文与字幕 | [阅读](https://pandaai.me/reports/immersive-translate.html) |
| 9 | **OpenMotion** | `nexu-io/openmotion` | 18.0k | AI 视觉与视频 | 用参考片定方向、品牌套件收住风格，并支持交付可继续编辑的工程 | [阅读](https://pandaai.me/reports/openmotion.html) |
| 10 | **Infinite Canvas** | `basketikun/infinite-canvas` | 10.8k | AI 视觉与视频 | 将每次参考图、状态与迭代分支保留在画布中，便于回溯与交接 | [阅读](https://pandaai.me/reports/infinite-canvas.html) |
| 11 | **OpenFilm** | `openfilm/openfilm` | 10.0k | AI 视觉与视频 | 允许创作者点改单个镜头并续剪，缓解 AI 视频一改全重生成的痛点 | [阅读](https://pandaai.me/reports/openfilm.html) |
| 12 | **Human Writing** | `KKKKhazix/human-writing` | 4.8k | AI 内容与写作 | 先盘点事实再落笔，用 36 项可枚举套话检查帮助改善中文读感 | [阅读](https://pandaai.me/reports/human-writing.html) |
| 13 | **OpenChatCut** | `0xsline/OpenChatCut` | 3.4k | AI 视觉与视频 | 对话式粗剪落到可撤销多轨时间线，并让 Agent 提供可核对的画面证据 | [阅读](https://pandaai.me/reports/openchatcut.html) |

---

## 快速开始

```bash
# 1. 克隆本仓库
git clone https://github.com/Builder-Vic/open-product-notes.git
cd open-product-notes

# 2. 安装 Skill 到 Codex / Claude Code
mkdir -p ~/.codex/skills ~/.claude/skills
cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown
cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown

# 3. 试跑一个你想学习的 GitHub 开源项目
./scripts/run-codex-teardown.sh pingdotgg/t3code
```

---

## Panda AI 相关子站

- **主站（开源产品拆解笔记）**：[https://pandaai.me](https://pandaai.me/)
- **AI Coding Showcase & Model Arena（原主站已迁移至此）**：[https://showcase.pandaai.me](https://showcase.pandaai.me/)
- **设计风格参考库**：[https://styles.pandaai.me](https://styles.pandaai.me/)
- **提示词参考库**：[https://prompts.pandaai.me](https://prompts.pandaai.me/)
- **AI 视觉模型对比库**：[https://images.pandaai.me](https://images.pandaai.me/)

---

## 致谢与内容声明

- **学习交流性质**：本仓库全部拆解笔记均为非商业性质的个人学习与研究整理，基于各项目在快照日期的公开文档、发版说明与社区公开讨论完成，仅代表个人学习观点，不代表原项目官方立场。
- **尊重原作者权益**：所有被分析项目的名称、商标、图标及原始代码版权均归各自作者与开源社区所有；本仓库不搬运任何第三方项目源码，且每篇笔记均清晰标注并链接至原 GitHub 仓库。
- **时效性提示**：星标数、版本号与功能细节均为分析当日快照，随上游项目迭代可能发生变化，请以原仓库最新信息为准。
- **勘误与下架通道**：如果原作者或社区朋友发现任何不准确之处，或不希望项目出现在本笔记库中，请随时提交 [Issue](https://github.com/Builder-Vic/open-product-notes/issues)，我们会在看到后第一时间更正或移除。

---

## 开源协议

本仓库中的 Skill 规范、辅助脚本与原创学习笔记采用 [MIT License](LICENSE) 开源共享。
