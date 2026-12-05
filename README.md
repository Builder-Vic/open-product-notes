<div align="center">

# `open-product-notes` · 开源 AI 产品拆解学习笔记

**一套自用并开源分享的产品经理视角拆解 Skill 与 48 份开源 AI 项目学习笔记，希望能帮产品同学、设计师和独立开发者更轻松看懂 GitHub 热门项目。**

[![在线官网](https://img.shields.io/badge/在线官网-pandaai.me-181818?style=for-the-badge&labelColor=C6FF4A)](https://pandaai.me/)
[![拆解笔记](https://img.shields.io/badge/拆解笔记-48%20份-C6FF4A?style=for-the-badge&logoColor=0A0A0A)](https://pandaai.me/#discover)
[![提示词库](https://img.shields.io/badge/提示词库-prompts.pandaai.me-FF6FBF?style=for-the-badge)](https://prompts.pandaai.me/)
[![AI作品展](https://img.shields.io/badge/AI作品展-showcase.pandaai.me-00FFC3?style=for-the-badge)](https://showcase.pandaai.me/)
[![MIT](https://img.shields.io/badge/License-MIT-262626?style=for-the-badge)](LICENSE)

**简体中文** · [English](README_EN.md) · [在线阅读 (pandaai.me)](https://pandaai.me/) · [安装 Skill](#快速开始) · [致谢与声明](#致谢与内容声明)

<br />

<a href="https://github.com/Builder-Vic/open-product-notes/blob/main/assets/pandaai-promo.mp4">
  <img src="assets/pandaai-promo-preview.gif" alt="Panda AI · open-product-notes 30s 产品宣传片预览" width="100%" />
</a>

<sub>🎬 <b>30 秒产品宣传片</b> · 点击画面观看 <a href="https://github.com/Builder-Vic/open-product-notes/blob/main/assets/pandaai-promo.mp4">1080p 完整有声版 MP4</a>（或直接访问 <a href="https://pandaai.me/">pandaai.me</a> 体验全部 48 份交互笔记）</sub>

</div>

---

## 为什么整理并开源这个仓库？

平时研究 GitHub 上优秀的开源 AI 项目时，作为产品经理经常会遇到两个小困扰：

1. **只看 README 容易偏浅**：能快速了解定位与亮点，但较难看清真实上手路径、默认配置、异常边界与失败恢复机制；
2. **直接读技术向解析门槛偏高**：偏重代码结构与实现细节，需要自己再翻译成用户旅程、交互规格和防呆规则。

所以我们打磨了一套平时自己用来读仓库的 **`pm-repo-teardown` Skill**，并把近期学习整理的 **48 份公开拆解笔记**（参考项目累计 **344 万+ Stars**）一并开源分享，在线目录托管在 **[https://pandaai.me/](https://pandaai.me/)**。个人水平有限，疏漏难免，非常欢迎大家提 Issue 勘误或一起完善。

---

## 仓库内容

- **`skills/pm-repo-teardown/`**：可复用的 Agent Skill（适配 **Claude Code / OpenAI Codex / Cursor / Antigravity**）
  - 约 **65% 产品体验与机制**：端到端用户旅程、核心功能规格梳理、隐性防呆与 AI 约束边界；
  - 约 **35% 定位与生态观察**：差异化切入点、同类对比与社区公开讨论反馈；
  - 内置 **`references/pm-diagram-system.md`**：10 条简洁的产品视角 SVG 配图建议（画服务蓝图与信息流转，不画开发类图）；
  - 输出离线可读的单文件交互 HTML（吸顶目录、全文检索、亮暗模式）。
- **`scripts/run-codex-teardown.sh`**：可选的一键单仓 / 批量整理脚本。
- **`public/reports/`**：全部 **48 份**已完成脱敏的公开产品拆解学习笔记（可在官网直接阅读，也可在本地浏览器打开）。

---

## 已整理的 48 份开源产品学习笔记

所有笔记均可在 **[https://pandaai.me/](https://pandaai.me/)** 按分类筛选、实时搜索并沉浸阅读：

| # | 项目名称 | 原开源仓库 | 快照星标 | 分类 | 核心产品观察 | 在线笔记 |
|:-:|:---|:---|---:|:---|:---|:---:|
| 1 | **OpenClaw** | `openclaw/openclaw` | 396k | Agent 基础设施 | OpenClaw 的强项是把入口、记忆、执行和回执串在一起 | [在线阅读](https://pandaai.me/reports/openclaw.html) |
| 2 | **Hermes Agent** | `NousResearch/hermes-agent` | 268k | Agent 基础设施 | 从桌面、终端或消息发任务，把验证过的方法留成可编辑的 Skill。下次另开会话或定时执行时，继续用同一套方法交付。 | [在线阅读](https://pandaai.me/reports/hermes-agent.html) |
| 3 | **OpenCode** | `anomalyco/opencode` | 230k | 编程 Agent | OpenCode 有机会成为开发者长期使用的工作入口，因为供应商换了，项目、历史和复核方式还能继续用 | [在线阅读](https://pandaai.me/reports/opencode.html) |
| 4 | **Firecrawl** | `firecrawl/firecrawl` | 214k | Agent 基础设施 | Firecrawl 把找网页、读正文和批量取材放进同一产品 | [在线阅读](https://pandaai.me/reports/firecrawl.html) |
| 5 | **CC Switch** | `farion1231/cc-switch` | 158k | 编程 Agent | CC Switch 先把分散的设置收成可重复选择的渠道卡，再把运行状态逐步搬到桌面 | [在线阅读](https://pandaai.me/reports/cc-switch.html) |
| 6 | **Claude Code** | `anthropics/claude-code` | 158k | 编程 Agent | Claude Code 最值得拆的是把接手任务拆成不同层次的决定 | [在线阅读](https://pandaai.me/reports/claude-code.html) |
| 7 | **UI UX Pro Max** | `nextlevelbuilder/ui-ux-pro-max-skill` | 157k | AI 设计与画布 | 强项是让编码助手先拿到成套候选，并把选定规则带进下一页 | [在线阅读](https://pandaai.me/reports/ui-ux-pro-max-skill.html) |
| 8 | **Taste Skill** | `Leonxlnx/taste-skill` | 124k | AI 设计与画布 | 最有价值的是把审美取舍提前写进逐屏计划，再把能测量的取舍带进真实浏览器 | [在线阅读](https://pandaai.me/reports/taste-skill.html) |
| 9 | **Claude Mem** | `thedotmack/claude-mem` | 121k | Agent 基础设施 | 最有价值的用户是反复回到同一项目、又常清空会话或换助手的人 | [在线阅读](https://pandaai.me/reports/claude-mem.html) |
| 10 | **Impeccable** | `pbakaus/impeccable` | 120k | AI 设计与画布 | 4.2 / 5。团队第一单就挑一个已有页面。 从定价卡或设置页上最影响操作的一处开始。用户能看到 AI 为什么动这里、修后有没有… | [在线阅读](https://pandaai.me/reports/impeccable.html) |
| 11 | **Open Design** | `nexu-io/open-design` | 111k | AI 设计与画布 | Open Design 的价值集中在能把第一版改下去并交出去 | [在线阅读](https://pandaai.me/reports/open-design.html) |
| 12 | **AutoResearch** | `karpathy/autoresearch` | 101k | 研究与 PM 方法 | 它把小模型训练拆成可回退的短实验 | [在线阅读](https://pandaai.me/reports/autoresearch.html) |
| 13 | **OpenCut** | `OpenCut-app/OpenCut` | 99.7k | AI 视频与剪辑 | OpenCut Classic 最适合在桌面浏览器里快速处理短片 | [在线阅读](https://pandaai.me/reports/opencut.html) |
| 14 | **HyperFrames** | `heygen-com/hyperframes` | 94.0k | AI 视频与剪辑 | 对需要反复换品牌、文案或商品的团队，HyperFrames 把一次成片变成一份可以接手的工程 | [在线阅读](https://pandaai.me/reports/hyperframes.html) |
| 15 | **T3 Code** | `pingdotgg/t3code` | 85.7k | 编程 Agent | 一句话判断：T3 Code 精准踩中了 2026 年开发者从「用 AI 补全代码」转向「同时管好几个 AI 干活」的品类跃迁，靠… | [在线阅读](https://pandaai.me/reports/t3code.html) |
| 16 | **OpenMontage** | `OpenMontageInc/OpenMontage` | 84.9k | AI 视频与剪辑 | OpenMontage 最值得研究的是先展示一版能拍板的东西，让人确认方向，再花钱做全片 | [在线阅读](https://pandaai.me/reports/openmontage.html) |
| 17 | **AFFiNE** | `toeverything/AFFiNE` | 81.2k | AI 设计与画布 | 适合常把零散素材变成方案的产品、设计和运营小组 | [在线阅读](https://pandaai.me/reports/affine.html) |
| 18 | **last30days Skill** | `mvanhorn/last30days-skill` | 78.5k | 研究与 PM 方法 | 在产品评审前问「过去一个月用户在抱怨什么」，比问「这个领域有什么趋势」更能发挥它的价值 | [在线阅读](https://pandaai.me/reports/last30days-skill.html) |
| 19 | **CLI-Anything** | `HKUDS/CLI-Anything` | 69.2k | Agent 基础设施 | 专业软件的供给侧先把程序里的动作和规则整理成稳定入口，使用侧的 Agent 才能把「做一个模型」拆成添加物体、调整镜头、验收画面 | [在线阅读](https://pandaai.me/reports/cli-anything.html) |
| 20 | **Penpot** | `penpot/penpot` | 63.0k | AI 设计与画布 | 在开放的设计工作区，用组件、令牌与主题表达规则。把原型和同事讨论，最后用 Inspect 与浏览器核对交付。 | [在线阅读](https://pandaai.me/reports/penpot.html) |
| 21 | **Multica** | `multica-ai/multica` | 58.7k | 编程 Agent | 最适合先试一个研发项目。 让同事分别发起、执行和验收同一张卡。只要接手者能找到实际改动并继续反馈，团队就看到了独立于模型的价值。… | [在线阅读](https://pandaai.me/reports/multica.html) |
| 22 | **Obsidian Skills** | `obsidianmd/obsidian-skills` | 55.5k | AI 写作与知识 | Obsidian Skills 最适合已经用本地笔记积累资料的人 | [在线阅读](https://pandaai.me/reports/obsidian-skills.html) |
| 23 | **Magpie** | `yetone/magpie` | 44.2k | 编程 Agent | Magpie 最适合已经为多个模型付费、又想保留原有工作台的人 | [在线阅读](https://pandaai.me/reports/magpie.html) |
| 24 | **Postiz** | `gitroomhq/postiz-app` | 42.8k | 增长、SEO 与运营 | Postiz 最值得学的是把发布对象做细到账号 | [在线阅读](https://pandaai.me/reports/postiz-app.html) |
| 25 | **女娲 Nuwa Skill** | `alchaincyf/nuwa-skill` | 39.5k | 研究与 PM 方法 | 给一个人名、一个主题，或一句卡住你的问题。女娲从公开材料里找他的做法、判断和表达，把它们做成下次还能调用的人物 Skill。 | [在线阅读](https://pandaai.me/reports/nuwa-skill.html) |
| 26 | **Blender MCP** | `ahujasid/mcp-for-blender` | 36.6k | Agent 基础设施 | 最有价值的用户是已经打开 Blender、清楚自己要改哪里的人 | [在线阅读](https://pandaai.me/reports/blender-mcp.html) |
| 27 | **Claude SEO** | `AgriciDaniel/claude-seo` | 33.9k | 增长、SEO 与运营 | Claude SEO 最成熟的体验是把“帮我看看这个网站”推进到可分派的工作 | [在线阅读](https://pandaai.me/reports/claude-seo.html) |
| 28 | **归藏 PPT Skill** | `op7418/guizang-ppt-skill` | 30.7k | AI 设计与画布 | 对已有内容的分享者，最值得复用的是「先对齐故事，后锁版式，最后逐页试播」 | [在线阅读](https://pandaai.me/reports/guizang-ppt-skill.html) |
| 29 | **OpenMausBot** | `milind-soni/OpenMausBot` | 29.6k | Agent 基础设施 | 最值得学的是把机器人身份、任务现场和交付留在同一条会话 | [在线阅读](https://pandaai.me/reports/openmausbot.html) |
| 30 | **PM Skills** | `phuryn/pm-skills` | 28.4k | 研究与 PM 方法 | 这套库最适合已经有一点材料、正在决定下一步的产品经理 | [在线阅读](https://pandaai.me/reports/pm-skills.html) |
| 31 | **宝玉 Skills** | `JimLiu/baoyu-skills` | 28.1k | AI 写作与知识 | 宝玉 Skills 把创作交给若干可单独调用的技能 | [在线阅读](https://pandaai.me/reports/baoyu-skills.html) |
| 32 | **Video Shotcraft** | `Vincentwei1021/video-shotcraft` | 24.0k | AI 视频与剪辑 | 它适合需要反复更新的软件宣传片 | [在线阅读](https://pandaai.me/reports/video-shotcraft.html) |
| 33 | **Khazix Writer** | `KKKKhazix/khazix-skills` | 22.7k | AI 写作与知识 | 先确认这篇文章要说什么、哪些经历属于作者 | [在线阅读](https://pandaai.me/reports/khazix-writer.html) |
| 34 | **img2threejs** | `img2threejs/img2threejs` | 22.3k | AI 设计与画布 | img2threejs 最适合后续要反复改件、加交互的制作任务 | [在线阅读](https://pandaai.me/reports/img2threejs.html) |
| 35 | **AI Goofish Monitor** | `Usagi-org/ai-goofish-monitor` | 21.4k | 增长、SEO 与运营 | 最适合目标清楚、可以等一等的高意向买家 | [在线阅读](https://pandaai.me/reports/ai-goofish-monitor.html) |
| 36 | **沉浸式翻译** | `immersive-translate/immersive-translate` | 19.9k | AI 写作与知识 | 这个产品最可迁移的能力，是让用户一边读译文，一边核对原文 | [在线阅读](https://pandaai.me/reports/immersive-translate.html) |
| 37 | **OpenMotion** | `nexu-io/openmotion` | 18.0k | AI 视频与剪辑 | 最有差异的路径是把参考视频的镜头节奏、品牌素材和人工修改留在同一份可重开的工程里 | [在线阅读](https://pandaai.me/reports/openmotion.html) |
| 38 | **GEO SEO Claude** | `zubair-trabzada/geo-seo-claude` | 12.0k | 增长、SEO 与运营 | 给站点运营、内容编辑和代理商一条从公开网址出发的路径。找到页面为什么难读、难引用，排出先修什么，再把同一轮发现装进给客户的报告。 | [在线阅读](https://pandaai.me/reports/geo-seo-claude.html) |
| 39 | **AIHOT** | `KKKKhazix/AIHOT` | 11.6k | 增长、SEO 与运营 | AIHOT 最值得拆的是「一条报道如何变成一次可追溯的选题决策」 | [在线阅读](https://pandaai.me/reports/aihot.html) |
| 40 | **Infinite Canvas** | `basketikun/infinite-canvas` | 10.8k | AI 设计与画布 | Infinite Canvas 把 AI 生图变成可回头检查、可以从某个节点继续的工作台 | [在线阅读](https://pandaai.me/reports/infinite-canvas.html) |
| 41 | **OpenFilm** | `openfilm/openfilm` | 10.0k | AI 视频与剪辑 | 已经用 Claude Code 或 Codex 的创作者，可以从一条录屏试起 | [在线阅读](https://pandaai.me/reports/openfilm.html) |
| 42 | **花叔 Art Motion** | `alchaincyf/huashu-art-motion` | 8.1k | AI 视频与剪辑 | 花叔把原来留在聊天里的审美意见写成可改的镜头计划和可复查的实际文件 | [在线阅读](https://pandaai.me/reports/huashu-art-motion.html) |
| 43 | **Agent Autoloop** | `KKKKhazix/agent-autoloop` | 7.0k | 编程 Agent | 定时、反馈和告警都可以派给已经登录的 Agent。一轮干完就退出。需要人决定时，卡片留下现场和选项，收到答复后再接着办。 | [在线阅读](https://pandaai.me/reports/agent-autoloop.html) |
| 44 | **Human Writing** | `KKKKhazix/human-writing` | 4.8k | AI 写作与知识 | 最值得借鉴的是开稿门槛和改稿顺序 | [在线阅读](https://pandaai.me/reports/human-writing.html) |
| 45 | **OpenChatCut** | `0xsline/OpenChatCut` | 3.4k | AI 视频与剪辑 | OpenChatCut 的差异在于交出能继续改的粗剪 | [在线阅读](https://pandaai.me/reports/openchatcut.html) |
| 46 | **BeefTV** | `glanderness/BeefTV` | 2.7k | AI 视频与剪辑 | BeefTV 最值得拆的是一次创作留下了什么 | [在线阅读](https://pandaai.me/reports/beeftv.html) |
| 47 | **麦田发布矩阵** | `CzzzzzzJ/mdldm-maitian` | 2.5k | 增长、SEO 与运营 | 麦田把每期视频拆成各平台的具体动作，并保留发布计划、最后确认人与上线结果 | [在线阅读](https://pandaai.me/reports/mdldm-maitian.html) |
| 48 | **Easel** | `ZJU-REAL/Easel` | 113 | 增长、SEO 与运营 | Easel 的优势在于把账号定位、来源素材和创作产物留在同一处 | [在线阅读](https://pandaai.me/reports/easel.html) |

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

# 3. 试跑一个你想学习的公开 GitHub 项目
./scripts/run-codex-teardown.sh pingdotgg/t3code
```

也可以直接在 Claude Code / Codex / Cursor 里对助手说：

> 「使用 `pm-repo-teardown` 帮我站在产品经理视角学习 `owner/repo`，输出一份离线可交互 HTML 笔记。」

---

## Panda AI 姐妹站点

- **开源产品拆解主站**：[https://pandaai.me](https://pandaai.me/)
- **Panda 提示词库**：[https://prompts.pandaai.me](https://prompts.pandaai.me/)
- **AI Coding 作品展 & Model Arena**：[https://showcase.pandaai.me](https://showcase.pandaai.me/)
- **设计风格令牌库**：[https://styles.pandaai.me](https://styles.pandaai.me/)
- **AI 视觉模型评测库**：[https://images.pandaai.me](https://images.pandaai.me/)

---

## 致谢与内容声明

- **学习交流性质**：本仓库全部拆解笔记均为非商业性质的个人学习与研究整理，基于各项目在快照日期的公开文档、发版说明与社区公开讨论完成，仅代表个人学习观点，不代表原项目官方立场。
- **尊重原作者权益**：所有被分析项目的名称、商标、图标及原始代码版权均归各自作者与开源社区所有；本仓库不搬运任何第三方项目源码，且每篇笔记均清晰标注并直链原 GitHub 仓库。
- **时效性提示**：星标数、版本号与功能细节均为分析当日快照，随上游项目迭代可能发生变化，请以原仓库最新信息为准。
- **勘误与下架通道**：如果原作者或社区朋友发现任何不准确之处，或不希望项目出现在本笔记库中，请随时提交 [Issue](https://github.com/Builder-Vic/open-product-notes/issues)，我们会在看到后第一时间更正或移除。

---

## 开源协议

本仓库中的 Skill 规范、辅助脚本与原创学习笔记基于 [MIT License](LICENSE) 开源共享。
