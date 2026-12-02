<div align="center">

# `open-product-notes`

**An open-source Agent Skill (`pm-repo-teardown`) & 48 product learning notes helping PMs, designers, and indie builders read GitHub AI repos in plain product language.**

[![Live Hub](https://img.shields.io/badge/Live%20Hub-pandaai.me-181818?style=for-the-badge)](https://pandaai.me/)
[![Notes](https://img.shields.io/badge/Learning%20Notes-48%20Repos-C6FF4A?style=for-the-badge)](https://pandaai.me/#discover)
[![Prompts](https://img.shields.io/badge/Prompt%20Hub-prompts.pandaai.me-FF6FBF?style=for-the-badge)](https://prompts.pandaai.me/)
[![Showcase](https://img.shields.io/badge/AI%20Showcase-showcase.pandaai.me-00FFC3?style=for-the-badge)](https://showcase.pandaai.me/)
[![MIT](https://img.shields.io/badge/License-MIT-262626?style=for-the-badge)](LICENSE)

[简体中文 (Default README)](README.md) · **English** · [Browse Online (pandaai.me)](https://pandaai.me/) · [Quickstart](#quickstart)

</div>

---

## About This Project

When Product Managers and indie builders study popular open-source AI repositories on GitHub, READMEs often skip UX edge cases while developer code reviews take extra effort to translate into product specs.

We built **`pm-repo-teardown`** for our own product research and open-sourced it together with **48 Chinese product learning notes** (covering **3440k+ snapshot GitHub Stars**) at **[pandaai.me](https://pandaai.me/)**, hoping it helps the community learn from great open-source projects faster. Note: the published teardown reports are currently written in Simplified Chinese, while the skill can be prompted to output in English or any language you prefer.

---

## Quickstart

```bash
git clone https://github.com/Builder-Vic/open-product-notes.git
cd open-product-notes

mkdir -p ~/.codex/skills ~/.claude/skills
cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown
cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown

./scripts/run-codex-teardown.sh pingdotgg/t3code
```

---

## Published Learning Notes (48)

Browse & filter all notes online at **[https://pandaai.me/](https://pandaai.me/)**:

| # | Project | Original Repo | Snapshot Stars | Category | Note |
|:-:|:---|:---|---:|:---|:---:|
| 1 | **OpenClaw** | `openclaw/openclaw` | 396k | Agent Infrastructure | [Read Note (ZH)](https://pandaai.me/reports/openclaw.html) |
| 2 | **Hermes Agent** | `NousResearch/hermes-agent` | 268k | Agent Infrastructure | [Read Note (ZH)](https://pandaai.me/reports/hermes-agent.html) |
| 3 | **OpenCode** | `anomalyco/opencode` | 230k | Coding Agents | [Read Note (ZH)](https://pandaai.me/reports/opencode.html) |
| 4 | **Firecrawl** | `firecrawl/firecrawl` | 214k | Agent Infrastructure | [Read Note (ZH)](https://pandaai.me/reports/firecrawl.html) |
| 5 | **CC Switch** | `farion1231/cc-switch` | 158k | Coding Agents | [Read Note (ZH)](https://pandaai.me/reports/cc-switch.html) |
| 6 | **Claude Code** | `anthropics/claude-code` | 158k | Coding Agents | [Read Note (ZH)](https://pandaai.me/reports/claude-code.html) |
| 7 | **UI UX Pro Max** | `nextlevelbuilder/ui-ux-pro-max-skill` | 157k | AI Design & Canvas | [Read Note (ZH)](https://pandaai.me/reports/ui-ux-pro-max-skill.html) |
| 8 | **Taste Skill** | `Leonxlnx/taste-skill` | 124k | AI Design & Canvas | [Read Note (ZH)](https://pandaai.me/reports/taste-skill.html) |
| 9 | **Claude Mem** | `thedotmack/claude-mem` | 121k | Agent Infrastructure | [Read Note (ZH)](https://pandaai.me/reports/claude-mem.html) |
| 10 | **Impeccable** | `pbakaus/impeccable` | 120k | AI Design & Canvas | [Read Note (ZH)](https://pandaai.me/reports/impeccable.html) |
| 11 | **Open Design** | `nexu-io/open-design` | 111k | AI Design & Canvas | [Read Note (ZH)](https://pandaai.me/reports/open-design.html) |
| 12 | **AutoResearch** | `karpathy/autoresearch` | 101k | Research & PM Skills | [Read Note (ZH)](https://pandaai.me/reports/autoresearch.html) |
| 13 | **OpenCut** | `OpenCut-app/OpenCut` | 99.7k | AI Video & Editing | [Read Note (ZH)](https://pandaai.me/reports/opencut.html) |
| 14 | **HyperFrames** | `heygen-com/hyperframes` | 94.0k | AI Video & Editing | [Read Note (ZH)](https://pandaai.me/reports/hyperframes.html) |
| 15 | **T3 Code** | `pingdotgg/t3code` | 85.7k | Coding Agents | [Read Note (ZH)](https://pandaai.me/reports/t3code.html) |
| 16 | **OpenMontage** | `OpenMontageInc/OpenMontage` | 84.9k | AI Video & Editing | [Read Note (ZH)](https://pandaai.me/reports/openmontage.html) |
| 17 | **AFFiNE** | `toeverything/AFFiNE` | 81.2k | AI Design & Canvas | [Read Note (ZH)](https://pandaai.me/reports/affine.html) |
| 18 | **last30days Skill** | `mvanhorn/last30days-skill` | 78.5k | Research & PM Skills | [Read Note (ZH)](https://pandaai.me/reports/last30days-skill.html) |
| 19 | **CLI-Anything** | `HKUDS/CLI-Anything` | 69.2k | Agent Infrastructure | [Read Note (ZH)](https://pandaai.me/reports/cli-anything.html) |
| 20 | **Penpot** | `penpot/penpot` | 63.0k | AI Design & Canvas | [Read Note (ZH)](https://pandaai.me/reports/penpot.html) |
| 21 | **Multica** | `multica-ai/multica` | 58.7k | Coding Agents | [Read Note (ZH)](https://pandaai.me/reports/multica.html) |
| 22 | **Obsidian Skills** | `obsidianmd/obsidian-skills` | 55.5k | AI Writing & Notes | [Read Note (ZH)](https://pandaai.me/reports/obsidian-skills.html) |
| 23 | **Magpie** | `yetone/magpie` | 44.2k | Coding Agents | [Read Note (ZH)](https://pandaai.me/reports/magpie.html) |
| 24 | **Postiz** | `gitroomhq/postiz-app` | 42.8k | Growth, SEO & Ops | [Read Note (ZH)](https://pandaai.me/reports/postiz-app.html) |
| 25 | **女娲 Nuwa Skill** | `alchaincyf/nuwa-skill` | 39.5k | Research & PM Skills | [Read Note (ZH)](https://pandaai.me/reports/nuwa-skill.html) |
| 26 | **Blender MCP** | `ahujasid/mcp-for-blender` | 36.6k | Agent Infrastructure | [Read Note (ZH)](https://pandaai.me/reports/blender-mcp.html) |
| 27 | **Claude SEO** | `AgriciDaniel/claude-seo` | 33.9k | Growth, SEO & Ops | [Read Note (ZH)](https://pandaai.me/reports/claude-seo.html) |
| 28 | **归藏 PPT Skill** | `op7418/guizang-ppt-skill` | 30.7k | AI Design & Canvas | [Read Note (ZH)](https://pandaai.me/reports/guizang-ppt-skill.html) |
| 29 | **OpenMausBot** | `milind-soni/OpenMausBot` | 29.6k | Agent Infrastructure | [Read Note (ZH)](https://pandaai.me/reports/openmausbot.html) |
| 30 | **PM Skills** | `phuryn/pm-skills` | 28.4k | Research & PM Skills | [Read Note (ZH)](https://pandaai.me/reports/pm-skills.html) |
| 31 | **宝玉 Skills** | `JimLiu/baoyu-skills` | 28.1k | AI Writing & Notes | [Read Note (ZH)](https://pandaai.me/reports/baoyu-skills.html) |
| 32 | **Video Shotcraft** | `Vincentwei1021/video-shotcraft` | 24.0k | AI Video & Editing | [Read Note (ZH)](https://pandaai.me/reports/video-shotcraft.html) |
| 33 | **Khazix Writer** | `KKKKhazix/khazix-skills` | 22.7k | AI Writing & Notes | [Read Note (ZH)](https://pandaai.me/reports/khazix-writer.html) |
| 34 | **img2threejs** | `img2threejs/img2threejs` | 22.3k | AI Design & Canvas | [Read Note (ZH)](https://pandaai.me/reports/img2threejs.html) |
| 35 | **AI Goofish Monitor** | `Usagi-org/ai-goofish-monitor` | 21.4k | Growth, SEO & Ops | [Read Note (ZH)](https://pandaai.me/reports/ai-goofish-monitor.html) |
| 36 | **沉浸式翻译** | `immersive-translate/immersive-translate` | 19.9k | AI Writing & Notes | [Read Note (ZH)](https://pandaai.me/reports/immersive-translate.html) |
| 37 | **OpenMotion** | `nexu-io/openmotion` | 18.0k | AI Video & Editing | [Read Note (ZH)](https://pandaai.me/reports/openmotion.html) |
| 38 | **GEO SEO Claude** | `zubair-trabzada/geo-seo-claude` | 12.0k | Growth, SEO & Ops | [Read Note (ZH)](https://pandaai.me/reports/geo-seo-claude.html) |
| 39 | **AIHOT** | `KKKKhazix/AIHOT` | 11.6k | Growth, SEO & Ops | [Read Note (ZH)](https://pandaai.me/reports/aihot.html) |
| 40 | **Infinite Canvas** | `basketikun/infinite-canvas` | 10.8k | AI Design & Canvas | [Read Note (ZH)](https://pandaai.me/reports/infinite-canvas.html) |
| 41 | **OpenFilm** | `openfilm/openfilm` | 10.0k | AI Video & Editing | [Read Note (ZH)](https://pandaai.me/reports/openfilm.html) |
| 42 | **花叔 Art Motion** | `alchaincyf/huashu-art-motion` | 8.1k | AI Video & Editing | [Read Note (ZH)](https://pandaai.me/reports/huashu-art-motion.html) |
| 43 | **Agent Autoloop** | `KKKKhazix/agent-autoloop` | 7.0k | Coding Agents | [Read Note (ZH)](https://pandaai.me/reports/agent-autoloop.html) |
| 44 | **Human Writing** | `KKKKhazix/human-writing` | 4.8k | AI Writing & Notes | [Read Note (ZH)](https://pandaai.me/reports/human-writing.html) |
| 45 | **OpenChatCut** | `0xsline/OpenChatCut` | 3.4k | AI Video & Editing | [Read Note (ZH)](https://pandaai.me/reports/openchatcut.html) |
| 46 | **BeefTV** | `glanderness/BeefTV` | 2.7k | AI Video & Editing | [Read Note (ZH)](https://pandaai.me/reports/beeftv.html) |
| 47 | **麦田发布矩阵** | `CzzzzzzJ/mdldm-maitian` | 2.5k | Growth, SEO & Ops | [Read Note (ZH)](https://pandaai.me/reports/mdldm-maitian.html) |
| 48 | **Easel** | `ZJU-REAL/Easel` | 113 | Growth, SEO & Ops | [Read Note (ZH)](https://pandaai.me/reports/easel.html) |

---

## Panda AI Companion Sites

- **Main Hub (Open Product Notes)**: [https://pandaai.me](https://pandaai.me/)
- **Prompt Hub**: [https://prompts.pandaai.me](https://prompts.pandaai.me/)
- **AI Coding Showcase & Model Arena**: [https://showcase.pandaai.me](https://showcase.pandaai.me/)
- **Design Styles Hub**: [https://styles.pandaai.me](https://styles.pandaai.me/)
- **Image Benchmarks Hub**: [https://images.pandaai.me](https://images.pandaai.me/)

---

## Attribution & Content Notice

All teardown notes in this repository are independent, non-commercial study notes compiled from publicly available repository docs, releases, and discussions. All project names, trademarks, and source code belong solely to their respective open-source authors and communities; no third-party source code is redistributed here. If any maintainer spots an inaccuracy or prefers a project not be listed, please open an [Issue](https://github.com/Builder-Vic/open-product-notes/issues) and we will update or remove it promptly.

Released under the [MIT License](LICENSE).
