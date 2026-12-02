#!/usr/bin/env python3
"""
Automatically sanitize all public AI PM teardown HTML reports for open-product-notes & pandaai.me:
- Skips non-public reports (e.g., 即梦 / jimeng / dreamina).
- Removes private ch7 ("A2A Fans" internal comparison) sections and all #ch7 TOC links.
- Removes any private evidence blocks, footnotes, relative a2afans links, or local /Users/fei paths.
- Extracts accurate Stars, GitHub repo, headline, summary, core verdict, and 3 key mechanisms.
- Injects clean SEO metadata (canonical, OG, Twitter, JSON-LD TechArticle), GA4, and
  a Meshy-harmonized floating pill back to https://pandaai.me/ and GitHub.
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

# Exclude private / non-public reports
EXCLUDE_KEYWORDS = ("即梦", "jimeng", "dreamina", "t3code-main-ai-pm")

# Curated display names, categories & verified star overrides where auto-parsing needs disambiguation
# Category keys: coding | infra | media | design | writing | growth | research
CURATED = {
    "claude-code":        ("Claude Code",        "coding",   "编程 Agent",      "Coding Agents",        None),
    "opencode":           ("OpenCode",           "coding",   "编程 Agent",      "Coding Agents",        None),
    "t3code":             ("T3 Code",            "coding",   "编程 Agent",      "Coding Agents",        85700),
    "multica":            ("Multica",            "coding",   "编程 Agent",      "Coding Agents",        58653),
    "cc-switch":          ("CC Switch",          "coding",   "编程 Agent",      "Coding Agents",        None),
    "agent-autoloop":     ("Agent Autoloop",     "coding",   "编程 Agent",      "Coding Agents",        7000),
    "magpie":             ("Magpie",             "coding",   "编程 Agent",      "Coding Agents",        None),

    "openclaw":           ("OpenClaw",           "infra",    "Agent 基础设施",  "Agent Infrastructure", None),
    "hermes-agent":       ("Hermes Agent",       "infra",    "Agent 基础设施",  "Agent Infrastructure", 267500),
    "firecrawl":          ("Firecrawl",          "infra",    "Agent 基础设施",  "Agent Infrastructure", None),
    "claude-mem":         ("Claude Mem",         "infra",    "Agent 基础设施",  "Agent Infrastructure", 121087),
    "cli-anything":       ("CLI-Anything",       "infra",    "Agent 基础设施",  "Agent Infrastructure", 69220),
    "blender-mcp":        ("Blender MCP",        "infra",    "Agent 基础设施",  "Agent Infrastructure", None),
    "openmausbot":        ("OpenMausBot",        "infra",    "Agent 基础设施",  "Agent Infrastructure", None),

    "opencut":            ("OpenCut",            "media",    "AI 视频与剪辑",   "AI Video & Editing",   None),
    "hyperframes":        ("HyperFrames",        "media",    "AI 视频与剪辑",   "AI Video & Editing",   None),
    "openmontage":        ("OpenMontage",        "media",    "AI 视频与剪辑",   "AI Video & Editing",   None),
    "video-shotcraft":    ("Video Shotcraft",    "media",    "AI 视频与剪辑",   "AI Video & Editing",   None),
    "openmotion":         ("OpenMotion",         "media",    "AI 视频与剪辑",   "AI Video & Editing",   18016),
    "openfilm":           ("OpenFilm",           "media",    "AI 视频与剪辑",   "AI Video & Editing",   10025),
    "huashu-art-motion":  ("花叔 Art Motion",    "media",    "AI 视频与剪辑",   "AI Video & Editing",   None),
    "openchatcut":        ("OpenChatCut",        "media",    "AI 视频与剪辑",   "AI Video & Editing",   3436),
    "beeftv":             ("BeefTV",             "media",    "AI 视频与剪辑",   "AI Video & Editing",   None),

    "ui-ux-pro-max-skill":("UI UX Pro Max",      "design",   "AI 设计与画布",   "AI Design & Canvas",   None),
    "taste-skill":        ("Taste Skill",        "design",   "AI 设计与画布",   "AI Design & Canvas",   None),
    "impeccable":         ("Impeccable",         "design",   "AI 设计与画布",   "AI Design & Canvas",   120060),
    "open-design":        ("Open Design",        "design",   "AI 设计与画布",   "AI Design & Canvas",   None),
    "affine":             ("AFFiNE",             "design",   "AI 设计与画布",   "AI Design & Canvas",   None),
    "penpot":             ("Penpot",             "design",   "AI 设计与画布",   "AI Design & Canvas",   63032),
    "guizang-ppt-skill":  ("归藏 PPT Skill",     "design",   "AI 设计与画布",   "AI Design & Canvas",   None),
    "img2threejs":        ("img2threejs",        "design",   "AI 设计与画布",   "AI Design & Canvas",   None),
    "infinite-canvas":    ("Infinite Canvas",    "design",   "AI 设计与画布",   "AI Design & Canvas",   10835),

    "obsidian-skills":    ("Obsidian Skills",    "writing",  "AI 写作与知识",   "AI Writing & Notes",   None),
    "baoyu-skills":       ("宝玉 Skills",        "writing",  "AI 写作与知识",   "AI Writing & Notes",   None),
    "khazix-writer":      ("Khazix Writer",      "writing",  "AI 写作与知识",   "AI Writing & Notes",   22711),
    "immersive-translate":("沉浸式翻译",          "writing",  "AI 写作与知识",   "AI Writing & Notes",   19924),
    "human-writing":      ("Human Writing",      "writing",  "AI 写作与知识",   "AI Writing & Notes",   4800),

    "postiz-app":         ("Postiz",             "growth",   "增长、SEO 与运营", "Growth, SEO & Ops",    None),
    "claude-seo":         ("Claude SEO",         "growth",   "增长、SEO 与运营", "Growth, SEO & Ops",    None),
    "geo-seo-claude":     ("GEO SEO Claude",     "growth",   "增长、SEO 与运营", "Growth, SEO & Ops",    12048),
    "ai-goofish-monitor": ("AI Goofish Monitor", "growth",   "增长、SEO 与运营", "Growth, SEO & Ops",    21403),
    "aihot":              ("AIHOT",              "growth",   "增长、SEO 与运营", "Growth, SEO & Ops",    None),
    "mdldm-maitian":      ("麦田发布矩阵",        "growth",   "增长、SEO 与运营", "Growth, SEO & Ops",    None),
    "easel":              ("Easel",              "growth",   "增长、SEO 与运营", "Growth, SEO & Ops",    None),

    "autoresearch":       ("AutoResearch",       "research", "研究与 PM 方法",  "Research & PM Skills", None),
    "last30days-skill":   ("last30days Skill",   "research", "研究与 PM 方法",  "Research & PM Skills", None),
    "nuwa-skill":         ("女娲 Nuwa Skill",    "research", "研究与 PM 方法",  "Research & PM Skills", 39500),
    "pm-skills":          ("PM Skills",          "research", "研究与 PM 方法",  "Research & PM Skills", None),
}


def parse_num(raw: str) -> int:
    s = raw.replace(",", "").replace(" ", "").replace("+", "").replace("约", "").replace("~", "").strip()
    m = re.search(r'(\d+(?:\.\d+)?)\s*万', s)
    if m:
        return int(float(m.group(1)) * 10000)
    m = re.search(r'(\d+(?:\.\d+)?)\s*[kK]', s)
    if m:
        return int(float(m.group(1)) * 1000)
    m = re.search(r'(\d{2,7})', s)
    if m:
        return int(m.group(1))
    return 0


def fmt_stars(n: int) -> str:
    if n >= 100000:
        return f"{n/1000:.0f}k"
    if n >= 1000:
        return f"{n/1000:.1f}k"
    if n > 0:
        return str(n)
    return "开源"


def remove_tag_block(html: str, start_pattern: str, tag_name: str) -> str:
    open_re = re.compile(rf"<{tag_name}\b[^>]*>", re.I)
    close_re = re.compile(rf"</{tag_name}\s*>", re.I)
    while True:
        m = re.search(start_pattern, html, re.I | re.S)
        if not m:
            break
        start_idx = m.start()
        pos = m.end()
        depth = 1
        end_idx = len(html)
        while depth > 0:
            next_open = open_re.search(html, pos)
            next_close = close_re.search(html, pos)
            if not next_close:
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


def extract_meta(path: Path) -> dict:
    fn = path.name
    raw_slug = fn.replace("-product-teardown.html", "").lower().replace("-main", "")
    slug = re.sub(r'[^a-z0-9-]+', '-', raw_slug).strip('-')
    html = path.read_text(encoding="utf-8", errors="ignore")

    cur = CURATED.get(slug)
    name = cur[0] if cur else slug
    tag_key = cur[1] if cur else "infra"
    cat_zh = cur[2] if cur else "Agent 基础设施"
    cat_en = cur[3] if cur else "Agent Infrastructure"
    star_override = cur[4] if cur else None

    # H1
    h1_m = re.search(r'<h1[^>]*>(.*?)</h1>', html, re.S)
    raw_h1 = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h1_m.group(1))).strip() if h1_m else name
    # Clean redundant brand prefix from headline for cleaner card display
    headline = raw_h1
    for prefix in [name, name.replace(" ", ""), slug]:
        if headline.lower().startswith(prefix.lower()):
            rest = headline[len(prefix):].lstrip(" ：:|·—-｜")
            if len(rest) >= 6:
                headline = rest
                break

    # Lead / summary
    lead_m = re.search(r'<p[^>]*class="[^"]*(?:lead|subtitle|hero-sub|hero-desc)[^"]*"[^>]*>(.*?)</p>', html, re.S)
    if not lead_m:
        hm = re.search(r'<(?:header|section)[^>]*class="[^"]*hero[^"]*"[^>]*>(.*?)</(?:header|section)>', html, re.S)
        if hm:
            lead_m = re.search(r'<p[^>]*>(.*?)</p>', hm.group(1), re.S)
    lead = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', lead_m.group(1))).strip() if lead_m else headline
    lead = re.sub(r'a2afans|a2a\s*fans', '目标产品', lead, flags=re.I)

    # Repo
    ghs = re.findall(r'https://github\.com/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)', html)
    repo = next((g.rstrip('/') for g in ghs if not g.startswith(('topics/', 'orgs/', 'features/', 'Builder-Vic/'))), "")

    # Stars
    if star_override is not None:
        stars_num = star_override
    else:
        ch0_pos = html.find('id="ch0"')
        hero_area = html[max(0, html.find('<main')):ch0_pos] if ch0_pos > 0 else html[:14000]
        hero_clean = re.sub(r'<svg.*?</svg>', '', hero_area, flags=re.S)
        tokens = [re.sub(r'\s+', ' ', t).strip() for t in re.split(r'<[^>]+>', hero_clean)]
        tokens = [t for t in tokens if t]
        stars_num = 0
        for i, tok in enumerate(tokens):
            if re.search(r'star|星标|收藏|关注度', tok, re.I) and len(tok) < 28:
                for j in (i + 1, i + 2, i - 1):
                    if 0 <= j < len(tokens) and re.search(r'^\s*~?约?\d[\d,\.]*\s*[kK万]?\+?\s*$', tokens[j]):
                        n = parse_num(tokens[j])
                        if n > stars_num:
                            stars_num = n
                            break
        if stars_num == 0:
            joined = " ".join(tokens)
            for m in re.finditer(r'(\d[\d,\.]*\s*[kK万]?)\s*(?:个?星标?|Stars?)', joined, re.I):
                n = parse_num(m.group(1))
                if n > stars_num:
                    stars_num = n
        if stars_num == 0:
            ch1_pos = html.find('id="ch1"')
            if ch1_pos > 0:
                ch1_txt = re.sub(r'<[^>]+>', ' ', html[ch1_pos:ch1_pos + 3000])
                for m in re.finditer(r'(\d[\d,\.]*\s*[kK万]?)\s*(?:个?星标?|Stars?|星)', ch1_txt, re.I):
                    n = parse_num(m.group(1))
                    if n > stars_num:
                        stars_num = n

    # Date
    dm = re.search(r'(2026-\d{2}-\d{2})', html[:20000])
    date = dm.group(1) if dm else "2026-12-02"

    # Verdict (concise 1-liner from ch0)
    ch0_pos = html.find('id="ch0"')
    ch0_slice = html[ch0_pos:ch0_pos + 4500] if ch0_pos > 0 else ""
    vm = re.search(r'class="[^"]*(?:ch-verdict|verdict)[^"]*"[^>]*>(.*?)</(?:p|div)>', ch0_slice, re.S)
    verdict = ""
    if vm:
        verdict = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', vm.group(1))).strip()
        verdict = re.sub(r'^(?:推断|事实|综合判断|核心结论|研究判断)\s*', '', verdict).strip()
        verdict = re.sub(r'a2afans|a2a\s*fans', '目标产品', verdict, flags=re.I)
        # Keep first sentence cleanly
        s1 = re.split(r'[。！？]', verdict)[0].strip()
        if 12 <= len(s1) <= 68:
            verdict = s1
        else:
            verdict = verdict[:64].rstrip("，、； ") + "…"
    if not verdict:
        verdict = lead[:64]

    # Highlights (up to 3 short mechanism tags from ch3)
    ch3_pos = html.find('id="ch3"')
    ch4_pos = html.find('id="ch4"')
    ch3_slice = html[ch3_pos:ch4_pos] if ch3_pos > 0 and ch4_pos > ch3_pos else ""
    spec_titles = re.findall(r'class="[^"]*(?:spec-title|prd-title|card-title|acc-title)[^"]*"[^>]*>(.*?)</(?:span|h3|h4|div)>', ch3_slice, re.S)
    if not spec_titles:
        spec_titles = re.findall(r'<summary[^>]*>(.*?)</summary>', ch3_slice, re.S)
    highlights = []
    for st in spec_titles:
        t = re.sub(r'<span[^>]*class="[^"]*tag[^"]*"[^>]*>.*?</span>', '', st, flags=re.S)
        t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', t)).strip()
        t = re.sub(r'^[0-9０-９]+[、.\s·｜|]+', '', t).strip()
        t = re.split(r'[：:|｜—–]', t)[0].strip()
        t = re.sub(r'\s*(?:事实|推断|研究判断|证据)\s*$', '', t).strip()
        if 3 <= len(t) <= 16 and t not in highlights:
            highlights.append(t)
        if len(highlights) >= 3:
            break
    if not highlights:
        highlights = ["端到端用户旅程", "反向 PRD 规格", "异常与防呆边界"]

    return {
        "src": fn,
        "slug": slug,
        "name": name,
        "repo": repo,
        "stars": fmt_stars(stars_num),
        "stars_num": stars_num,
        "category": cat_zh,
        "category_en": cat_en,
        "tag_key": tag_key,
        "date": date,
        "headline": headline,
        "summary": lead[:150],
        "verdict": verdict,
        "highlights": highlights,
    }


def sanitize_html(html: str, meta: dict, total_count: int) -> str:
    # 1. Remove full <section ... id="ch7" ...>...</section>
    html = remove_tag_block(html, r'<section\b[^>]*\bid\s*=\s*["\']ch7["\'][^>]*>', "section")

    # 2. Remove all <a ... href="#ch7" ...>...</a> TOC links
    html = remove_tag_block(html, r'<a\b[^>]*\bhref\s*=\s*["\']#ch7["\'][^>]*>', "a")

    # 3. Remove any <article> or <li> mentioning a2afans / /Users/fei
    for pat in [
        r'<article\b[^>]*>(?:(?!</article>).)*(?:a2a\s*fans|a2afans|/Users/fei)(?:(?!</article>).)*</article>',
        r'<li\b[^>]*>(?:(?!</li>).)*(?:a2a\s*fans|a2afans|/Users/fei|a2afans-frontend)(?:(?!</li>).)*</li>',
    ]:
        html = re.sub(pat, "", html, flags=re.I | re.S)

    # 4. Remove standalone <h3>...A2A Fans...</h3> + immediately following list/p/grid
    html = re.sub(
        r'<h3\b[^>]*>[^<]*(?:a2a\s*fans|a2afans)[^<]*</h3>\s*(?:<ul\b[^>]*>.*?</ul>|<ol\b[^>]*>.*?</ol>|<p\b[^>]*>.*?</p>|<div\b[^>]*class="[^"]*source-grid[^"]*"[^>]*>\s*</div>)',
        "",
        html,
        flags=re.I | re.S,
    )
    html = re.sub(r'<h3\b[^>]*>[^<]*(?:a2a\s*fans|a2afans)[^<]*</h3>', "", html, flags=re.I)

    # 5. Clean paragraphs mentioning private baselines or local paths
    def clean_p(m):
        block = m.group(0)
        if re.search(r'a2a\s*fans|a2afans|/Users/fei', block, re.I):
            inner_m = re.match(r'(<p\b[^>]*>)(.*?)(</p>)', block, re.I | re.S)
            if not inner_m:
                return ""
            open_t, inner, close_t = inner_m.groups()
            parts = re.split(r'(?<=[。！？])', inner)
            kept = [
                s for s in parts
                if s.strip() and not re.search(r'a2a\s*fans|a2afans|/Users/fei|本机前端|本机演示|第\s*07\s*章|三张卡依据本地', s, re.I)
            ]
            if kept:
                cleaned = "".join(kept).strip()
                cleaned = re.sub(r'/Users/fei[^\s<>"\'，。、；）)]*', '本地目录', cleaned)
                return f"{open_t}{cleaned}{close_t}"
            return ""
        return block

    html = re.sub(r'<p\b[^>]*>.*?</p>', clean_p, html, flags=re.I | re.S)

    # 6. Clean footer source strings mentioning A2A Fans
    html = re.sub(r'[、，,与及和\s]*(?:A2A\s*FANS|A2A\s*Fans|a2afans)[^<。，,\n]*', '', html, flags=re.I)

    # 7. Clean any remaining local paths or relative private links
    html = re.sub(r'/Users/fei/[^\s<>"\'`）)，。、；]*', '本地示例目录', html)
    html = re.sub(r'\.\./\.\./\.\./a2afans-frontend[^\s<>"\']*', '#', html, flags=re.I)
    html = re.sub(r'a2afans|a2a\s*fans', '参考产品', html, flags=re.I)

    # 8. Inject clean SEO head tags + GA4 + Meshy-harmonized floating return pill
    canonical_url = f"{SITE_ORIGIN}/reports/{meta['slug']}.html"
    page_title = f"{meta['name']} 产品拆解笔记 — {meta['headline']} | Panda AI"
    og_image = f"{SITE_ORIGIN}/brand/og-cover.png"

    html = re.sub(r'<meta\b[^>]*name\s*=\s*["\']description["\'][^>]*>\s*', '', html, flags=re.I)
    html = re.sub(r'<link\b[^>]*rel\s*=\s*["\']canonical["\'][^>]*>\s*', '', html, flags=re.I)
    html = re.sub(r'<meta\b[^>]*property\s*=\s*["\']og:[^"\']+["\'][^>]*>\s*', '', html, flags=re.I)
    html = re.sub(r'<meta\b[^>]*name\s*=\s*["\']twitter:[^"\']+["\'][^>]*>\s*', '', html, flags=re.I)
    html = re.sub(r'<script\b[^>]*type\s*=\s*["\']application/ld\+json["\'][^>]*>.*?</script>\s*', '', html, flags=re.I | re.S)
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
            "codeRepository": f"https://github.com/{meta['repo']}" if meta["repo"] else GITHUB_REPO,
        },
        "isPartOf": {"@type": "WebSite", "name": "Panda AI — Open Product Notes", "url": SITE_ORIGIN},
    }, ensure_ascii=False).replace("</", "<\\/")

    desc_attr = meta["summary"].replace('"', '&quot;')
    title_attr = page_title.replace('"', '&quot;')

    seo_block = f"""
<!-- pandaai-teardown-seo:start -->
<meta name="description" content="{desc_attr}" />
<meta name="keywords" content="{meta['name']}, {meta['repo']}, 开源产品拆解, AI产品经理, 反向PRD, open-product-notes, Panda AI" />
<link rel="canonical" href="{canonical_url}" />
<link rel="icon" href="/brand/favicon.ico" />
<link rel="apple-touch-icon" href="/brand/panda-keycap-icon.png" />
<meta property="og:site_name" content="Panda AI" />
<meta property="og:type" content="article" />
<meta property="og:title" content="{title_attr}" />
<meta property="og:description" content="{desc_attr}" />
<meta property="og:url" content="{canonical_url}" />
<meta property="og:image" content="{og_image}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{title_attr}" />
<meta name="twitter:description" content="{desc_attr}" />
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
.panda-portal-pill{{position:fixed;right:18px;bottom:18px;z-index:9999;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;background:rgba(18,18,18,.92);color:#f5f5f5;border:1px solid rgba(198,255,74,.32);box-shadow:0 14px 32px rgba(0,0,0,.35);backdrop-filter:blur(12px);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Inter",sans-serif;font-size:12px;font-weight:600;line-height:1}}
.panda-portal-pill a{{color:#f5f5f5 !important;text-decoration:none !important;display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:999px;transition:background .15s ease,color .15s ease}}
.panda-portal-pill a:hover{{background:rgba(198,255,74,.16);color:#C6FF4A !important}}
.panda-portal-pill .sep{{width:1px;height:12px;background:rgba(255,255,255,.2)}}
@media print{{.panda-portal-pill{{display:none !important}}}}
</style>
<!-- pandaai-teardown-seo:end -->
"""

    portal_pill = f"""
<nav class="panda-portal-pill" aria-label="Panda AI 站点导航">
  <a href="/#discover" title="返回 Panda AI 拆解目录"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>全部 {total_count} 份笔记</span></a>
  <span class="sep" aria-hidden="true"></span>
  <a href="{GITHUB_REPO}" target="_blank" rel="noopener noreferrer" title="GitHub 开源仓库"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg><span>GitHub</span></a>
</nav>
"""

    html = html.replace("</head>", seo_block + "\n</head>", 1)
    html = html.replace("</body>", portal_pill + "\n</body>", 1)
    return html


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # Remove any old html files first so removed/excluded reports don't linger
    for old in OUT_DIR.glob("*.html"):
        old.unlink()

    src_files = sorted(
        p for p in SRC_DIR.glob("*-product-teardown.html")
        if not any(k in p.name.lower() for k in EXCLUDE_KEYWORDS)
    )
    metas = [extract_meta(p) for p in src_files]
    metas.sort(key=lambda r: (-r["stars_num"], r["slug"]))

    catalog = []
    for meta in metas:
        src_path = SRC_DIR / meta["src"]
        raw = src_path.read_text(encoding="utf-8", errors="ignore")
        cleaned = sanitize_html(raw, meta, len(metas))
        out_path = OUT_DIR / f"{meta['slug']}.html"
        out_path.write_text(cleaned, encoding="utf-8")

        leaks = re.findall(r'a2a\s*fans|a2afans|/Users/fei|id="ch7"|href="#ch7"', cleaned, re.I)
        if leaks:
            raise RuntimeError(f"Privacy leak remained in {meta['slug']}.html: {leaks[:5]}")

        entry = {k: v for k, v in meta.items() if k != "src"}
        entry["url"] = f"/reports/{meta['slug']}.html"
        entry["canonical"] = f"{SITE_ORIGIN}/reports/{meta['slug']}.html"
        entry["github_url"] = f"https://github.com/{meta['repo']}" if meta["repo"] else GITHUB_REPO
        catalog.append(entry)

    total_stars = sum(r["stars_num"] for r in catalog)
    (OUT_DIR / "catalog.json").write_text(
        json.dumps(
            {"generated_at": "2026-12-02", "count": len(catalog), "total_stars": total_stars, "reports": catalog},
            ensure_ascii=False,
            indent=2,
        ) + "\n",
        encoding="utf-8",
    )
    print(f"Sanitized {len(catalog)} public reports with 0 privacy leaks! Total stars = {total_stars:,} ({round(total_stars/1000)}k+)")


if __name__ == "__main__":
    main()
