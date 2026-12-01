<div align="center">

# `open-product-notes`

**An open-source Agent Skill & learning library to help Product Managers and indie builders read GitHub AI repositories in plain product language.**

[![Live Notes](https://img.shields.io/badge/Live%20Notes-pandaai.me-0f172a?style=for-the-badge)](https://pandaai.me/)
[![Reports](https://img.shields.io/badge/Learning%20Notes-13%20Repos-fbbf24?style=for-the-badge)](https://pandaai.me/#reports)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e?style=for-the-badge)](LICENSE)

[Read Notes Online (pandaai.me)](https://pandaai.me/) · [中文说明 (README_ZH.md)](README_ZH.md) · [Install Skill](#quickstart) · [Disclaimer & Attribution](#attribution--content-notice)

</div>

---

## Why We Shared This

When learning from great open-source AI projects on GitHub, Product Managers and designers often run into a small gap:

- **READMEs** are great for a quick intro, but usually leave out user journeys, default settings, edge-case fallbacks, and failure recovery details.
- **Code-focused walkthroughs** are super helpful for engineers, yet take extra effort for PMs to translate into flows, PRDs, and UX takeaways.

We built **`pm-repo-teardown`** for our own daily product research and decided to open-source it along with **13 example teardown notes** (hosted at **[pandaai.me](https://pandaai.me/)**), hoping it helps fellow PMs, designers, and indie builders learn from excellent open-source work a little faster. Contributions, corrections, and suggestions are always welcome.

---

## What's Inside

1. **Reusable Agent Skill (`skills/pm-repo-teardown/`)** for **Claude Code, OpenAI Codex, Cursor, and Antigravity**:
   - **~65% Product Experience & Mechanics**: end-to-end user journey, reverse-engineered feature specs, implicit guardrails, and AI reliability boundaries.
   - **~35% Positioning & Community Signals**: differentiation, growth context from public releases/discussions, and practical takeaways.
   - **Clean PM-Friendly SVG Diagrams** (`references/pm-diagram-system.md`): simple service blueprints and information-flow diagrams instead of code dependency graphs.
   - **Single-File Interactive HTML Output**: offline-readable, sticky table of contents, keyword search, and light/dark theme toggle.
2. **Helper Script (`scripts/run-codex-teardown.sh`)**: optional script to run single-repo or batch teardowns locally with Codex CLI.
3. **13 Public Learning Notes (`public/reports/` & [pandaai.me](https://pandaai.me/))**: example outputs across coding agents, agent memory, design skills, AI video/visual tools, and writing workflows.

---

## Example Teardown Notes (13)

Read online at **[https://pandaai.me/](https://pandaai.me/)** or open `public/reports/*.html` directly in your browser:

| # | Project | Original Repo | Snapshot Stars | Category | Key Product Takeaway | Note |
|:-:|:---|:---|---:|:---|:---|:---:|
| 1 | **Claude Mem** | `thedotmack/claude-mem` | 121.1k | Agent Infrastructure | Turns past session work into retrievable cross-session memory | [Read](https://pandaai.me/reports/claude-mem.html) |
| 2 | **Impeccable** | `pbakaus/impeccable` | 120.1k | AI Design & Frontend | Turns subjective design polish into 24 atomic actions & 62 deterministic checks | [Read](https://pandaai.me/reports/impeccable.html) |
| 3 | **T3 Code** | `pingdotgg/t3code` | 85.7k | Coding Agent Workspace | Multi-agent delegation deck: parallel runs, mid-task model swap, mobile PR approval | [Read](https://pandaai.me/reports/t3code.html) |
| 4 | **CLI-Anything** | `HKUDS/CLI-Anything` | 69.2k | Agent Infrastructure | Wraps pro desktop apps into Agent-callable CLIs verified by real output files | [Read](https://pandaai.me/reports/cli-anything.html) |
| 5 | **Multica** | `multica-ai/multica` | 58.7k | Coding Agent Workspace | Uses a single task card to make multi-person Agent delegation reviewable | [Read](https://pandaai.me/reports/multica.html) |
| 6 | **Khazix Writer** | `KKKKhazix/khazix-skills` | 22.7k | AI Writing & Content | 4-step editorial workflow with 5 writing archetypes & 4-layer pre-publish checks | [Read](https://pandaai.me/reports/khazix-writer.html) |
| 7 | **AI Goofish Monitor** | `Usagi-org/ai-goofish-monitor` | 21.4k | Vertical AI Tools | Keyword + AI filtering that splits "no alerts" into 8 diagnosable states | [Read](https://pandaai.me/reports/ai-goofish-monitor.html) |
| 8 | **Immersive Translate** | `immersive-translate/immersive-translate` | 19.9k | Vertical AI Tools | Inline bilingual reading that keeps original text in place across web, PDFs & subtitles | [Read](https://pandaai.me/reports/immersive-translate.html) |
| 9 | **OpenMotion** | `nexu-io/openmotion` | 18.0k | AI Visual & Video | Reference-video-guided brand motion studio with editable project handoff | [Read](https://pandaai.me/reports/openmotion.html) |
| 10 | **Infinite Canvas** | `basketikun/infinite-canvas` | 10.8k | AI Visual & Video | Keeps every reference image, state, and iteration branch visible on one canvas | [Read](https://pandaai.me/reports/infinite-canvas.html) |
| 11 | **OpenFilm** | `openfilm/openfilm` | 10.0k | AI Visual & Video | Lets creators hand-edit a single scene instead of regenerating the entire video | [Read](https://pandaai.me/reports/openfilm.html) |
| 12 | **Human Writing** | `KKKKhazix/human-writing` | 4.8k | AI Writing & Content | Fact-inventory first + 36 enumerable cliché checks for more natural Chinese writing | [Read](https://pandaai.me/reports/human-writing.html) |
| 13 | **OpenChatCut** | `0xsline/OpenChatCut` | 3.4k | AI Visual & Video | Conversational rough-cut editing anchored on an undoable multi-track timeline | [Read](https://pandaai.me/reports/openchatcut.html) |

---

## Quickstart

```bash
# 1. Clone this repository
git clone https://github.com/Builder-Vic/open-product-notes.git
cd open-product-notes

# 2. Install the skill for OpenAI Codex / Claude Code
mkdir -p ~/.codex/skills ~/.claude/skills
cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown
cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown

# 3. Run on any public GitHub repository you want to study
./scripts/run-codex-teardown.sh pingdotgg/t3code
```

You can also invoke it directly in Claude Code, Codex, Cursor, or Antigravity:

> "Use `pm-repo-teardown` to help me study `owner/repo` from a Product Manager's perspective and export a single-file HTML note."

---

## Repository Structure

```text
open-product-notes/
├── skills/
│   └── open-product-notes/
│       ├── SKILL.md                      # PM teardown guide & prompt rules
│       └── references/
│           └── pm-diagram-system.md      # Clean SVG diagram guidelines for PMs
├── scripts/
│   ├── run-codex-teardown.sh             # Optional single / batch runner
│   ├── sanitize-reports.py               # Scrubs local paths & adds SEO tags
│   └── build-site.mjs                    # Generates pandaai.me index, sitemap & llms.txt
├── benchmark/
│   └── t3code-product-benchmark.html     # Reference HTML layout template
├── public/
│   ├── index.html                        # Hosted at https://pandaai.me/
│   ├── sitemap.xml / robots.txt / llms.txt
│   └── reports/                          # 13 standalone HTML learning notes
├── worker/index.js                       # Cloudflare Worker static router
├── wrangler.jsonc                        # Cloudflare Workers config
└── AGENTS.md                             # Agent workspace instructions
```

---

## Panda AI Companion Sites

- **Main Site (Open Product Notes)**: [https://pandaai.me](https://pandaai.me/)
- **AI Coding Showcase & Model Arena**: [https://showcase.pandaai.me](https://showcase.pandaai.me/)
- **Design Styles Hub**: [https://styles.pandaai.me](https://styles.pandaai.me/)
- **Prompt Vault**: [https://prompts.pandaai.me](https://prompts.pandaai.me/)
- **Image Model Benchmarks**: [https://images.pandaai.me](https://images.pandaai.me/)

---

## Attribution & Content Notice

- **Educational & Non-Commercial Purpose**: All teardown notes in this repository are independent, non-commercial learning summaries created from publicly accessible repository documentation, releases, and community discussions. They reflect personal study notes and do not represent the official views of any analyzed project.
- **Respect for Original Authors**: All project names, trademarks, and original source code belong entirely to their respective authors and open-source communities. No third-party source code is redistributed here, and every note links directly back to the original GitHub repository.
- **Point-in-Time Snapshots**: Metrics (such as GitHub Stars, versions, and features) reflect the date noted inside each report and may change as upstream projects evolve.
- **Corrections & Removal Requests**: If you are a maintainer or contributor and spot any inaccuracy—or prefer that your project not be included—please open an [Issue](https://github.com/Builder-Vic/open-product-notes/issues) and we will promptly update or remove it.

---

## License

The skill templates, scripts, and original study notes in this repository are shared under the [MIT License](LICENSE).
