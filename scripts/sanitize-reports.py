#!/usr/bin/env python3
"""
Sanitize 14 AI PM teardown HTML reports for public open-source & pandaai.me launch:
- Removes private ch7 ("A2A Fans" internal comparison) sections and all #ch7 TOC links.
- Removes any private evidence blocks, footnotes, or local /Users/fei paths.
- Injects clean SEO metadata (canonical, OG, Twitter, JSON-LD TechArticle), GA4, and
  an unobtrusive top-right navigation pill back to https://pandaai.me/ and GitHub.
"""
import json
import os
import re
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
SRC_DIR = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT_DIR / "raw-reports"
OUT_DIR = ROOT_DIR / "public" / "reports"
SITE_ORIGIN = "https://pandaai.me"
GITHUB_REPO = "https://github.com/Builder-Vic/open-product-notes"

REPORTS = [
    {
        "src": "claude-mem-product-teardown.html",
        "slug": "claude-mem",
        "name": "Claude Mem",
        "repo": "thedotmack/claude-mem",
        "stars": "121.1k",
        "stars_num": 121087,
        "forks": "10.5k",
        "category": "Agent 基础设施",
        "category_en": "Agent Infrastructure",
        "tag_key": "infra",
        "date": "2026-12-02",
        "headline": "把上一次工作留给下一次会话：跨会话 Agent 记忆如何做到 12.1 万星",
        "summary": "拆解 thedotmack/claude-mem 如何从工作过程自动沉淀可检索记忆，解决跨会话失忆、换工具丢上下文的痛点，含反向 PRD、异常防呆与 65% 产品交互剖析。",
        "verdict": "从「事后找记录」变成「自动把上次决定递给下一位助手」",
        "highlights": ["三层渐进召回", "跨设备记忆同步", "隐私脱敏与防污染"],
    },
    {
        "src": "Impeccable-product-teardown.html",
        "slug": "impeccable",
        "name": "Impeccable",
        "repo": "pbakaus/impeccable",
        "stars": "120.1k",
        "stars_num": 120060,
        "forks": "7.2k",
        "category": "AI 设计与前端",
        "category_en": "AI Design & Frontend",
        "tag_key": "design",
        "date": "2026-12-01",
        "headline": "把 AI 改稿变成可以验收的设计工作：12 万星设计 Skill 深度拆解",
        "summary": "拆解 pbakaus/impeccable 如何用 24 个设计动作、62 条确定性规则和 4 类页面模式，让 Claude Code / Codex / Cursor 告别通用 AI 模板味。",
        "verdict": "把玄学审美拆成 62 条可复核、可验收的设计动作",
        "highlights": ["24 个原子设计指令", "62 条确定性审查规则", "人选方向 + 原位试稿"],
    },
    {
        "src": "t3code-product-teardown.html",
        "slug": "t3code",
        "name": "T3 Code",
        "repo": "pingdotgg/t3code",
        "stars": "85.7k",
        "stars_num": 85700,
        "forks": "15.0k",
        "category": "编程 Agent 工作台",
        "category_en": "Coding Agent Workspace",
        "tag_key": "coding",
        "date": "2026-12-01",
        "headline": "从 0 到 85.7k Star，把命令行编程 Agent 做成跨端指挥台",
        "summary": "拆解 pingdotgg/t3code 如何在 Cursor 与官方客户端并存的格局下 296 天积累 85.7k 星，聚焦多 Agent 并行派活、中途热切模型、电脑发任务手机点批准的委派体验。",
        "verdict": "不卖模型差价、不抢编辑器饭碗，专攻多 Agent 跨端指挥",
        "highlights": ["并行多线派活", "中途无损热切模型", "移动端审批 PR"],
    },
    {
        "src": "CLI-Anything-product-teardown.html",
        "slug": "cli-anything",
        "name": "CLI-Anything",
        "repo": "HKUDS/CLI-Anything",
        "stars": "69.2k",
        "stars_num": 69220,
        "forks": "6.5k",
        "category": "Agent 基础设施",
        "category_en": "Agent Infrastructure",
        "tag_key": "infra",
        "date": "2026-12-01",
        "headline": "把专业软件的动作做成 Agent 的工具：69.2k 星通用工具化范式拆解",
        "summary": "拆解 HKUDS/CLI-Anything 如何将建模、修图、PDF 与音视频等专业软件封装成 Agent 可调用的标准化命令，并用真实成品而非口头回报做验收。",
        "verdict": "把一次性的软件接入，变成可安装、可验收的通用能力",
        "highlights": ["真实成品级验收", "79+ 专业软件工具包", "失败分段定位机制"],
    },
    {
        "src": "multica-product-teardown.html",
        "slug": "multica",
        "name": "Multica",
        "repo": "multica-ai/multica",
        "stars": "58.7k",
        "stars_num": 58653,
        "forks": "7.7k",
        "category": "编程 Agent 工作台",
        "category_en": "Coding Agent Workspace",
        "tag_key": "coding",
        "date": "2026-12-01",
        "headline": "如何把 AI 派工变成团队可评审的工作：58.7k 星协作台深度拆解",
        "summary": "拆解 multica-ai/multica 如何用一张任务卡承接目标、指派、运行进展与成果证据，接入 31 款编程工具与 6 类 IM 渠道，让多人团队能评审和接力 AI 工作。",
        "verdict": "多人共用 Agent 的关键不是算力，而是任务卡留存可核对的证据",
        "highlights": ["单卡承接派工与验收", "31 款 Agent 统一接入", "飞书 / Slack / 微信触达"],
    },
    {
        "src": "khazix-writer-product-teardown.html",
        "slug": "khazix-writer",
        "name": "Khazix Writer",
        "repo": "KKKKhazix/khazix-skills",
        "stars": "22.7k",
        "stars_num": 22711,
        "forks": "2.4k",
        "category": "AI 内容与写作",
        "category_en": "AI Writing & Content",
        "tag_key": "writing",
        "date": "2026-12-02",
        "headline": "把公众号长文拆成四步编辑工作：22.7k 星写作 Skill 产品拆解",
        "summary": "拆解 KKKKhazix/khazix-skills 中的 Khazix Writer 如何把 5 种写作原型与 4 层交稿自检做成可安装的写作工作流，由人给观点、AI 搭叙事并过硬规则质检。",
        "verdict": "人给经历与判断，AI 按四步编辑流水线完成素材、叙事与自检",
        "highlights": ["5 种长文写作原型", "4 层交稿前自检", "可复用选题与范文库"],
    },
    {
        "src": "ai-goofish-monitor-product-teardown.html",
        "slug": "ai-goofish-monitor",
        "name": "AI Goofish Monitor",
        "repo": "Usagi-org/ai-goofish-monitor",
        "stars": "21.4k",
        "stars_num": 21403,
        "forks": "3.4k",
        "category": "垂直 AI 效率工具",
        "category_en": "Vertical AI Tools",
        "tag_key": "vertical",
        "date": "2026-12-01",
        "headline": "从反复刷闲鱼到等待有理由的推荐：21.4k 星垂直监控工具拆解",
        "summary": "拆解 Usagi-org/ai-goofish-monitor 如何把二手商品盯盘做成「规则过滤 + AI 语义判断 + 7 类渠道推送」的可配置任务，并把「没有消息」拆成 8 种可诊断状态。",
        "verdict": "不是推更多商品，而是只推「附带核验理由、值得点开」的候选",
        "highlights": ["关键词 + AI 双层筛选", "8 种无消息诊断状态", "7 类机器人渠道推送"],
    },
    {
        "src": "immersive-translate-product-teardown.html",
        "slug": "immersive-translate",
        "name": "沉浸式翻译",
        "repo": "immersive-translate/immersive-translate",
        "stars": "19.9k",
        "stars_num": 19924,
        "forks": "1.2k",
        "category": "垂直 AI 效率工具",
        "category_en": "Vertical AI Tools",
        "tag_key": "vertical",
        "date": "2026-12-01",
        "headline": "在原网页读译文，也能看回原文：3,000 万激活双语产品的体验拆解",
        "summary": "拆解沉浸式翻译如何凭借「原文留在现场的段落双语对照」切中首次价值，再将同一心智复用到 PDF 论文、双语字幕与多模型切换，放大留存与商业化空间。",
        "verdict": "把译文放回原文语境，同时解决读懂速度与可信度核验",
        "highlights": ["原段双语对照心智", "网页 / 论文 / 字幕统一体验", "三类失败明确分流"],
    },
    {
        "src": "openmotion-product-teardown.html",
        "slug": "openmotion",
        "name": "OpenMotion",
        "repo": "nexu-io/openmotion",
        "stars": "18.0k",
        "stars_num": 18016,
        "forks": "1.8k",
        "category": "AI 视觉与视频创作",
        "category_en": "AI Visual & Video",
        "tag_key": "media",
        "date": "2026-12-01",
        "headline": "把参考视频变成可继续改的品牌短片：18k 星动效短片工作台拆解",
        "summary": "拆解 nexu-io/openmotion 如何用 287 套模板、152 套品牌套件与 104 项创作技能，让品牌短片既有参考片定方向，又能逐镜头、逐文案持续精修。",
        "verdict": "用参考片定节奏、用品牌套件收住风格，交付可续改的活工程",
        "highlights": ["152 套品牌套件约束", "287 套动效短片模板", "成片与可续改工程双交付"],
    },
    {
        "src": "infinite-canvas-product-teardown.html",
        "slug": "infinite-canvas",
        "name": "Infinite Canvas",
        "repo": "basketikun/infinite-canvas",
        "stars": "10.8k",
        "stars_num": 10835,
        "forks": "2.5k",
        "category": "AI 视觉与视频创作",
        "category_en": "AI Visual & Video",
        "tag_key": "media",
        "date": "2026-12-01",
        "headline": "把每一版的参考与结果留在画布：10.8k 星 AI 创作画布产品研报",
        "summary": "拆解 basketikun/infinite-canvas 如何让围绕商品图的多轮迭代过程可视化留痕：明确指定本轮参考、展示生成状态、从任意节点分叉并交接给下一位协作者。",
        "verdict": "让 AI 生图从「盲盒抽卡」变成「过程可回溯、节点可接力」的画布",
        "highlights": ["参考图与结果同画布留痕", "4 类多模态统一画布", "23.4% 高二开 Fork 比"],
    },
    {
        "src": "openfilm-product-teardown.html",
        "slug": "openfilm",
        "name": "OpenFilm",
        "repo": "openfilm/openfilm",
        "stars": "10.0k",
        "stars_num": 10025,
        "forks": "998",
        "category": "AI 视觉与视频创作",
        "category_en": "AI Visual & Video",
        "tag_key": "media",
        "date": "2026-12-01",
        "headline": "把 AI 初稿交给人接着剪：58 天破万星的 AI 视频工作台拆解",
        "summary": "拆解 openfilm/openfilm 如何整合剪辑、画布、浏览器三大桌面工作台，让 Agent 排好网页镜头、字幕和媒体，创作者可以精准点改一处并交出可续剪工程。",
        "verdict": "解决 AI 宣传片「一改全重生成」的死穴，把初稿做成可手改工程",
        "highlights": ["剪辑 / 画布 / 浏览器三合一", "单处精准点改不毁全片", "原稿、用量与输出三处兜底"],
    },
    {
        "src": "human-writing-product-teardown.html",
        "slug": "human-writing",
        "name": "Human Writing",
        "repo": "KKKKhazix/human-writing",
        "stars": "4.8k",
        "stars_num": 4800,
        "forks": "375",
        "category": "AI 内容与写作",
        "category_en": "AI Writing & Content",
        "tag_key": "writing",
        "date": "2026-12-02",
        "headline": "把中文改稿拆成可复核的编辑步骤：去 AI 味写作 Skill 拆解",
        "summary": "拆解 KKKKhazix/human-writing 如何用 5 份任务手册与 36 项检查规则，先盘点可写事实、再定叙事视角、最后排查套话，把「去 AI 味」做成可验收流程。",
        "verdict": "去 AI 味不是换提示词玄学，而是先盘事实、再删枚举套话",
        "highlights": ["先盘事实再落笔", "36 项可枚举套话检查", "作者验收口吻边界"],
    },
    {
        "src": "OpenChatCut-product-teardown.html",
        "slug": "openchatcut",
        "name": "OpenChatCut",
        "repo": "0xsline/OpenChatCut",
        "stars": "3.4k",
        "stars_num": 3436,
        "forks": "524",
        "category": "AI 视觉与视频创作",
        "category_en": "AI Visual & Video",
        "tag_key": "media",
        "date": "2026-12-01",
        "headline": "把一句剪辑需求变成可审阅、可撤销的多轨粗剪：开源对话剪辑器拆解",
        "summary": "拆解 0xsline/OpenChatCut 如何把对话式 AI 粗剪落到可撤销的多轨时间线上，明确人机拍板节点，让 Agent 拿画面证据证明自己剪对了。",
        "verdict": "对话式剪辑的信任来自「时间线可撤回 + 让 Agent 交证据」",
        "highlights": ["多轨时间线可审阅可撤销", "内置聊天 + 外部 Agent 双接入", "工程 / 素材 / 交付独立恢复"],
    },
]


def remove_tag_block(html: str, start_pattern: str, tag_name: str) -> str:
    """Remove full balanced <tag_name ...>...</tag_name> matching start_pattern."""
    open_re = re.compile(rf"<{tag_name}\b[^>]*>", re.I)
    close_re = re.compile(rf"</{tag_name}\s*>", re.I)
    while True:
        m = re.search(start_pattern, html, re.I | re.S)
        if not m:
            break
        start_idx = m.start()
        pos = m.end()
        depth = 1
        while depth > 0:
            next_open = open_re.search(html, pos)
            next_close = close_re.search(html, pos)
            if not next_close:
                # Unbalanced fallback: stop at end
                end_idx = len(html)
                break
            if next_open and next_open.start() < next_close.start():
                depth += 1
                pos = next_open.end()
            else:
                depth -= 1
                pos = next_close.end()
                end_idx = pos
        html = html[:start_idx] + html[end_idx:]
    return html


def sanitize_html(html: str, meta: dict) -> str:
    # 1. Remove full <section ... id="ch7" ...>...</section>
    html = remove_tag_block(html, r'<section\b[^>]*\bid\s*=\s*["\']ch7["\'][^>]*>', "section")

    # 2. Remove all <a ... href="#ch7" ...>...</a> TOC links
    html = remove_tag_block(html, r'<a\b[^>]*\bhref\s*=\s*["\']#ch7["\'][^>]*>', "a")

    # 3. Remove any <article ...> containing a2afans / A2A Fans / /Users/fei
    for pat in [
        r'<article\b[^>]*>(?:(?!</article>).)*(?:a2a\s*fans|a2afans|/Users/fei)(?:(?!</article>).)*</article>',
        r'<li\b[^>]*>(?:(?!</li>).)*(?:a2a\s*fans|a2afans|/Users/fei|a2afans-frontend)(?:(?!</li>).)*</li>',
    ]:
        html = re.sub(pat, "", html, flags=re.I | re.S)

    # 4. Remove standalone <h3>...A2A Fans...</h3> + immediately following <ul>/<ol>/<p>/<div class="source-grid">
    html = re.sub(
        r'<h3\b[^>]*>[^<]*(?:a2a\s*fans|a2afans)[^<]*</h3>\s*(?:<ul\b[^>]*>.*?</ul>|<ol\b[^>]*>.*?</ol>|<p\b[^>]*>.*?</p>|<div\b[^>]*class="[^"]*source-grid[^"]*"[^>]*>\s*</div>)',
        "",
        html,
        flags=re.I | re.S,
    )
    # Remove any remaining empty source-grid or h3 mentioning a2a
    html = re.sub(r'<h3\b[^>]*>[^<]*(?:a2a\s*fans|a2afans)[^<]*</h3>', "", html, flags=re.I)

    # 5. Remove <p ...> blocks explicitly about A2A Fans baseline/scope or /Users/fei paths
    def clean_p(m):
        block = m.group(0)
        if re.search(r'a2a\s*fans|a2afans|/Users/fei', block, re.I):
            # If the paragraph ALSO contains useful public snapshot info (e.g. OpenChatCut or 即梦), keep non-private sentences
            inner_m = re.match(r'(<p\b[^>]*>)(.*?)(</p>)', block, re.I | re.S)
            if not inner_m:
                return ""
            open_t, inner, close_t = inner_m.groups()
            # Split by Chinese/English sentence ends and drop private sentences
            parts = re.split(r'(?<=[。！？])', inner)
            kept = [s for s in parts if s.strip() and not re.search(r'a2a\s*fans|a2afans|/Users/fei|本机前端|本机演示|第\s*07\s*章|三张卡依据本地', s, re.I)]
            if kept:
                cleaned = "".join(kept).strip()
                cleaned = re.sub(r'/Users/fei[^\s<>"\'，。、；）)]*', '本地技能包目录', cleaned)
                return f"{open_t}{cleaned}{close_t}"
            return ""
        return block

    html = re.sub(r'<p\b[^>]*>.*?</p>', clean_p, html, flags=re.I | re.S)

    # 6. Clean footer source strings mentioning A2A Fans
    html = re.sub(r'[、，,与及和\s]*(?:A2A\s*FANS|A2A\s*Fans|a2afans)[^<。，,\n]*', '', html, flags=re.I)

    # 7. Clean any remaining /Users/fei paths in code/text/attributes
    html = re.sub(r'/Users/fei/[^\s<>"\'`）)，。、；]*', '本地示例目录', html)
    html = re.sub(r'\.\./\.\./\.\./a2afans-frontend[^\s<>"\']*', '#', html, flags=re.I)

    # 8. Strip any lingering mention of a2afans / A2A Fans anywhere (e.g., meta description or stray words)
    html = re.sub(r'a2afans|a2a\s*fans', '目标产品', html, flags=re.I)

    # 9. Replace/inject SEO head tags + GA4 + back-bar CSS/HTML
    canonical_url = f"{SITE_ORIGIN}/reports/{meta['slug']}.html"
    page_title = f"{meta['name']} 产品深度拆解 — {meta['headline']} | Panda AI"
    og_image = f"{SITE_ORIGIN}/brand/og-cover.png"

    # Remove old meta description/canonical/og/twitter/ld+json to avoid duplicates
    html = re.sub(r'<meta\b[^>]*name\s*=\s*["\']description["\'][^>]*>\s*', '', html, flags=re.I)
    html = re.sub(r'<link\b[^>]*rel\s*=\s*["\']canonical["\'][^>]*>\s*', '', html, flags=re.I)
    html = re.sub(r'<meta\b[^>]*property\s*=\s*["\']og:[^"\']+["\'][^>]*>\s*', '', html, flags=re.I)
    html = re.sub(r'<meta\b[^>]*name\s*=\s*["\']twitter:[^"\']+["\'][^>]*>\s*', '', html, flags=re.I)
    html = re.sub(r'<script\b[^>]*type\s*=\s*["\']application/ld\+json["\'][^>]*>.*?</script>\s*', '', html, flags=re.I | re.S)

    # Update <title>
    html = re.sub(r'<title>.*?</title>', f'<title>{page_title}</title>', html, count=1, flags=re.I | re.S)

    ld_json = json.dumps({
        "@context": "https://schema.org",
        "@type": "TechArticle",
        "headline": f"{meta['name']}：{meta['headline']}",
        "description": meta["summary"],
        "url": canonical_url,
        "image": og_image,
        "datePublished": meta["date"],
        "dateModified": meta["date"],
        "inLanguage": "zh-CN",
        "author": {"@type": "Organization", "name": "Panda AI", "url": SITE_ORIGIN},
        "publisher": {
            "@type": "Organization",
            "name": "Panda AI",
            "url": SITE_ORIGIN,
            "logo": {"@type": "ImageObject", "url": f"{SITE_ORIGIN}/brand/panda-keycap-icon.png"},
        },
        "about": {
            "@type": "SoftwareApplication",
            "name": meta["name"],
            "codeRepository": f"https://github.com/{meta['repo']}",
        },
        "isPartOf": {"@type": "WebSite", "name": "Panda AI — AI Product Teardown Hub", "url": SITE_ORIGIN},
    }, ensure_ascii=False).replace("</", "<\\/")

    seo_block = f"""
<!-- pandaai-teardown-seo:start -->
<meta name="description" content="{meta['summary']}" />
<meta name="keywords" content="{meta['name']}, {meta['repo']}, AI产品拆解, AI Product Teardown, 开源产品分析, AI产品经理, 反向PRD, Panda AI" />
<link rel="canonical" href="{canonical_url}" />
<link rel="icon" href="/brand/favicon.ico" />
<link rel="apple-touch-icon" href="/brand/panda-keycap-icon.png" />
<meta property="og:site_name" content="Panda AI" />
<meta property="og:type" content="article" />
<meta property="og:title" content="{page_title}" />
<meta property="og:description" content="{meta['summary']}" />
<meta property="og:url" content="{canonical_url}" />
<meta property="og:image" content="{og_image}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{page_title}" />
<meta name="twitter:description" content="{meta['summary']}" />
<meta name="twitter:image" content="{og_image}" />
<script type="application/ld+json">{ld_json}</script>
<script id="pandaai-ga4" data-measurement-id="G-YMZTP6SZQZ">
(() => {{
  const id = document.currentScript.dataset.measurementId;
  if (location.hostname !== 'pandaai.me' || !/^G-[A-Z0-9]+$/.test(id)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){{ window.dataLayer.push(arguments); }};
  window.gtag('js', new Date());
  window.gtag('config', id);
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(s);
}})();
</script>
<style id="pandaai-portal-bar-css">
.panda-portal-pill{{position:fixed;right:18px;bottom:18px;z-index:9999;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;background:rgba(15,23,42,.92);color:#f8fafc;border:1px solid rgba(148,163,184,.28);box-shadow:0 10px 28px rgba(15,23,42,.22);backdrop-filter:blur(10px);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Inter",sans-serif;font-size:12px;font-weight:500;line-height:1}}
.panda-portal-pill a{{color:#f8fafc !important;text-decoration:none !important;display:inline-flex;align-items:center;gap:5px;padding:3px 6px;border-radius:999px;transition:background .15s ease}}
.panda-portal-pill a:hover{{background:rgba(255,255,255,.14)}}
.panda-portal-pill .sep{{width:1px;height:12px;background:rgba(148,163,184,.35)}}
@media print{{.panda-portal-pill{{display:none !important}}}}
</style>
<!-- pandaai-teardown-seo:end -->
"""

    portal_pill = f"""
<nav class="panda-portal-pill" aria-label="Panda AI 站点导航">
  <a href="/" title="返回 Panda AI 研报目录"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>全部 13 份研报</span></a>
  <span class="sep" aria-hidden="true"></span>
  <a href="{GITHUB_REPO}" target="_blank" rel="noopener noreferrer" title="开源 Skill 与完整仓库"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg><span>GitHub Skill</span></a>
</nav>
"""

    html = html.replace("</head>", seo_block + "\n</head>", 1)
    html = html.replace("</body>", portal_pill + "\n</body>", 1)
    return html


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    catalog = []
    for meta in REPORTS:
        src_path = SRC_DIR / meta["src"]
        assert src_path.exists(), f"Missing report: {src_path}"
        raw = src_path.read_text(encoding="utf-8")
        cleaned = sanitize_html(raw, meta)
        out_path = OUT_DIR / f"{meta['slug']}.html"
        out_path.write_text(cleaned, encoding="utf-8")

        # Privacy verification audit
        leaks = re.findall(r'a2a\s*fans|a2afans|/Users/fei|id="ch7"|href="#ch7"', cleaned, re.I)
        print(f"[OK] {meta['slug']}.html ({len(cleaned)//1024} KB) | leaks={len(leaks)}")
        if leaks:
            raise RuntimeError(f"Privacy leak remained in {meta['slug']}.html: {leaks[:5]}")

        entry = {k: v for k, v in meta.items() if k != "src"}
        entry["url"] = f"/reports/{meta['slug']}.html"
        entry["canonical"] = f"{SITE_ORIGIN}/reports/{meta['slug']}.html"
        entry["github_url"] = f"https://github.com/{meta['repo']}"
        catalog.append(entry)

    (OUT_DIR / "catalog.json").write_text(
        json.dumps({"generated_at": "2026-12-02", "count": len(catalog), "reports": catalog}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"\nAll {len(catalog)} reports sanitized with 0 privacy leaks.")


if __name__ == "__main__":
    main()
