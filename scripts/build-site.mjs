#!/usr/bin/env node
/**
 * Builds pandaai.me full Meshy-faithful Panda AI Hub, SEO assets, and bilingual GitHub READMEs
 * directly from public/reports/catalog.json:
 * - public/index.html      (Full Meshy 7-section rhythm: Bamboo-Lime Hero -> Dark FeatureTabs ->
 *                           McpSection -> Bamboo-Lime Craft Bento -> Sunset Stats + 3D Visual Strip ->
 *                           Clean De-AI-ified 48-Report Directory -> Giant Aurora CTA -> Curved Lime Footer)
 * - public/404.html
 * - public/sitemap.xml / robots.txt / llms.txt
 * - README.md (Chinese default) + README_EN.md (English optional)
 */
import { readFile, writeFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(new URL('.', import.meta.url)));
const PUBLIC_DIR = join(ROOT, 'public');
const SITE_ORIGIN = 'https://pandaai.me';
const GITHUB_REPO = 'https://github.com/Builder-Vic/open-product-notes';
const PROMPTS_URL = 'https://prompts.pandaai.me/';
const SHOWCASE_URL = 'https://showcase.pandaai.me/';
const STYLES_URL = 'https://styles.pandaai.me/';
const IMAGES_URL = 'https://images.pandaai.me/';

const esc = (v) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CATEGORIES = [
  { key: 'all', label: '全部笔记' },
  { key: 'coding', label: '编程 Agent' },
  { key: 'infra', label: 'Agent 基础设施' },
  { key: 'media', label: 'AI 视频与剪辑' },
  { key: 'design', label: 'AI 设计与画布' },
  { key: 'writing', label: 'AI 写作与知识' },
  { key: 'growth', label: '增长与运营' },
  { key: 'research', label: '研究与 PM' },
];

const SHOWCASE_CARDS = [
  {
    img: '/brand/art/track-coding.webp',
    slug: 'claude-code',
    name: 'Claude Code',
    repo: 'anthropics/claude-code',
    stars: '158k',
    track: '编程 Agent',
    line: '如何把项目任务交给 AI，同时把决定留在人手里',
  },
  {
    img: '/brand/art/track-infra.webp',
    slug: 'openclaw',
    name: 'OpenClaw',
    repo: 'openclaw/openclaw',
    stars: '396k',
    track: 'Agent 基础设施',
    line: '在常用聊天里，把入口、记忆与执行串成自己的 AI',
  },
  {
    img: '/brand/art/track-video.webp',
    slug: 'opencut',
    name: 'OpenCut',
    repo: 'OpenCut-app/OpenCut',
    stars: '99.7k',
    track: 'AI 视频与剪辑',
    line: '开源剪辑替代承诺背后的完整时间线与交接设计',
  },
  {
    img: '/brand/art/track-design.webp',
    slug: 'impeccable',
    name: 'Impeccable',
    repo: 'pbakaus/impeccable',
    stars: '120k',
    track: 'AI 设计与画布',
    line: '把玄学改稿拆成 24 个动作与 62 条可验收规则',
  },
  {
    img: '/brand/art/track-writing.webp',
    slug: 'khazix-writer',
    name: 'Khazix Writer',
    repo: 'KKKKhazix/khazix-skills',
    stars: '22.7k',
    track: 'AI 写作与知识',
    line: '把公众号长文拆成四步编辑流水线与交稿前自检',
  },
  {
    img: '/brand/art/stage-panda-blueprint.webp',
    slug: 't3code',
    name: 'T3 Code',
    repo: 'pingdotgg/t3code',
    stars: '85.7k',
    track: '编程 Agent',
    line: '多 Agent 并行派活、中途热切模型与手机审批 PR',
  },
  {
    img: '/brand/art/stage-agent-preview.webp',
    slug: 'claude-mem',
    name: 'Claude Mem',
    repo: 'thedotmack/claude-mem',
    stars: '121k',
    track: 'Agent 基础设施',
    line: '让跨会话记忆自动把上次决定递给下一位助手',
  },
];

// Clean, De-AI-ified Editorial Cards (zero nested gray boxes, zero pill-tag clutter!)
function renderCards(reports) {
  return reports
    .map((r, i) => {
      const isMega = r.stars_num >= 80000;
      const searchBlob = `${r.name} ${r.repo} ${r.category} ${r.category_en} ${r.headline} ${r.summary} ${r.verdict} ${r.highlights.join(' ')}`.toLowerCase();
      return `
      <article class="dir-card" data-cat="${esc(r.tag_key)}" data-stars="${r.stars_num}" data-date="${esc(r.date)}" data-name="${esc(r.name.toLowerCase())}" data-idx="${i}" data-search="${esc(searchBlob)}">
        <a class="dir-card-link" href="${esc(r.url)}">
          <div class="dir-top">
            <span class="dir-repo">${esc(r.repo)}</span>
            <span class="dir-star${isMega ? ' is-mega' : ''}">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"/></svg>
              ${esc(r.stars)}
            </span>
          </div>
          <h3 class="dir-title">${esc(r.name)}<span class="dir-sep"> · </span>${esc(r.headline)}</h3>
          <p class="dir-excerpt">${esc(r.verdict)}</p>
          <div class="dir-foot">
            <span class="dir-cat">${esc(r.category)}</span>
            <span class="dir-arrow" aria-hidden="true">阅读 <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg></span>
          </div>
        </a>
      </article>`;
    })
    .join('\n');
}

function buildStructuredData(reports, totalStarsW) {
  const siteId = `${SITE_ORIGIN}/#website`;
  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': siteId,
          url: `${SITE_ORIGIN}/`,
          name: 'Panda AI — Open Product Notes',
          alternateName: 'Panda AI 开源 AI 产品拆解学习笔记',
          description: `开源分享 ${reports.length} 份高星 AI 开源项目产品经理视角拆解笔记（参考星标累计 ${totalStarsW} 万+）与可复用 pm-repo-teardown Skill，并直达 Panda AI 提示词库与 AI 作品展。`,
          inLanguage: ['zh-CN', 'en'],
          sameAs: [GITHUB_REPO, PROMPTS_URL, SHOWCASE_URL],
        },
        {
          '@type': 'CollectionPage',
          url: `${SITE_ORIGIN}/`,
          name: `Panda AI — ${reports.length} 份开源 AI 产品拆解学习笔记与 PM Skill`,
          description: `帮产品经理和独立开发者轻松读懂 GitHub 热门 AI 项目：约 65% 产品功能旅程与隐性边界 + 35% 定位与增长观察，完全开源免费学习。`,
          isPartOf: { '@id': siteId },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: reports.length,
            itemListElement: reports.map((r, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: `${r.name}：${r.headline}`,
              url: r.canonical,
            })),
          },
        },
        {
          '@type': 'SoftwareSourceCode',
          name: 'open-product-notes (pm-repo-teardown Skill)',
          description: 'Open-source product learning notes & reusable PM teardown skill for Claude Code, Codex, and Cursor.',
          codeRepository: GITHUB_REPO,
          license: 'https://opensource.org/licenses/MIT',
          programmingLanguage: ['Markdown', 'Bash', 'HTML', 'JavaScript'],
          url: `${SITE_ORIGIN}/#skill`,
        },
      ],
    },
    null,
    0
  ).replace(/</g, '\\u003c');
}

function renderIndex(catalog) {
  const reports = catalog.reports;
  const totalStars = reports.reduce((a, r) => a + (r.stars_num || 0), 0);
  const totalStarsW = Math.round(totalStars / 10000);
  const catCounts = reports.reduce((acc, r) => {
    acc[r.tag_key] = (acc[r.tag_key] || 0) + 1;
    return acc;
  }, {});
  const topMarquee = reports.slice(0, 18);
  const quickPicks = reports.slice(0, 6);

  const title = `Panda AI — ${reports.length} 份开源 AI 产品拆解笔记 · 提示词库 · AI 作品展`;
  const desc = `用产品经理看得懂的语言整理 ${reports.length} 份高星 GitHub 开源 AI 项目拆解笔记（涵盖 Claude Code、OpenClaw、OpenCode、T3 Code、OpenCut、Firecrawl、Penpot 等），附开源 pm-repo-teardown Skill，并直达 Panda AI 提示词库与 AI 作品展。`;
  const keywords =
    'Panda AI, open-product-notes, AI产品拆解, 开源项目拆解, 产品经理学习笔记, pm-repo-teardown, 提示词库, AI作品展, Claude Code, OpenClaw, OpenCode, T3 Code, OpenCut, Firecrawl, Penpot';

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta name="keywords" content="${esc(keywords)}" />
  <meta name="author" content="Panda AI (Builder-Vic)" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${SITE_ORIGIN}/" />
  <link rel="icon" href="/brand/favicon.ico" />
  <link rel="apple-touch-icon" href="/brand/panda-keycap-icon.png" />

  <meta property="og:site_name" content="Panda AI" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="zh_CN" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${SITE_ORIGIN}/" />
  <meta property="og:image" content="${SITE_ORIGIN}/brand/og-cover.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${SITE_ORIGIN}/brand/og-cover.png" />

  <link rel="preload" href="/brand/fonts/barlow-600.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/brand/art/hero-panda.webp" as="image" />

  <script type="application/ld+json">${buildStructuredData(reports, totalStarsW)}</script>
  <script id="pandaai-ga4" data-measurement-id="G-YMZTP6SZQZ">
    (() => {
      const id = document.currentScript.dataset.measurementId;
      if (location.hostname !== 'pandaai.me' || !/^G-[A-Z0-9]+$/.test(id)) return;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', id);
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.appendChild(s);
    })();
  </script>

  <style>
    @font-face { font-family: "Barlow"; font-style: normal; font-weight: 400; font-display: swap; src: url("/brand/fonts/barlow-400.woff2") format("woff2"); }
    @font-face { font-family: "Barlow"; font-style: normal; font-weight: 500; font-display: swap; src: url("/brand/fonts/barlow-500.woff2") format("woff2"); }
    @font-face { font-family: "Barlow"; font-style: normal; font-weight: 600; font-display: swap; src: url("/brand/fonts/barlow-600.woff2") format("woff2"); }
    @font-face { font-family: "Barlow"; font-style: normal; font-weight: 700; font-display: swap; src: url("/brand/fonts/barlow-700.woff2") format("woff2"); }

    :root {
      --page: #181818;
      --deep: #0E0E0E;
      --surface: #1E1E1E;
      --ink: #0A0A0A;
      --body: #DEDEDE;
      --muted: #9B9B9B;
      --acid: #C6FF4A;
      --acid-soft: #D7FF82;
      --acid-deep: #B4F03A;
      --mint: #00FFC3;
      --violet: #AF89F8;
      --pink: #FF6FBF;
      --shell: 1200px;
      --ease: cubic-bezier(0.22, 1, 0.36, 1);
      --font-sans: "Barlow", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
    }

    *, *::before, *::after { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html { scroll-behavior: smooth; overflow-x: clip; background: var(--page); color: var(--body); }
    body {
      margin: 0;
      background: var(--page);
      color: var(--body);
      font-family: var(--font-sans);
      font-size: 15px;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
      overflow-x: clip;
    }
    ::selection { background: var(--acid); color: #101010; }
    a { color: inherit; text-decoration: none; }
    button, input, select { font: inherit; }
    button { cursor: pointer; border: 0; background: none; color: inherit; }
    code, pre { font-family: var(--font-mono); }

    .shell { width: min(100% - 32px, var(--shell)); margin: 0 auto; }

    /* Motion Primitives */
    @keyframes driftA { 0%,100%{transform:translate3d(0,0,0) scale(1) rotate(0deg)} 50%{transform:translate3d(3.5%,-4%,0) scale(1.08) rotate(5deg)} }
    @keyframes driftB { 0%,100%{transform:translate3d(0,0,0) scale(1.04) rotate(0deg)} 50%{transform:translate3d(-4%,3%,0) scale(0.96) rotate(-6deg)} }
    @keyframes floaty { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-13px) rotate(-1.4deg)} }
    @keyframes marquee { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
    @keyframes sheenSweep { 0%{transform:translateX(-160%) skewX(-18deg);opacity:0} 35%{opacity:.58} 100%{transform:translateX(300%) skewX(-18deg);opacity:0} }
    @keyframes ping { 75%,100%{transform:scale(2.1);opacity:0} }
    @keyframes gradientPan { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }

    .grad-border { position: relative; }
    .grad-border::before {
      content: "";
      position: absolute; inset: 0; border-radius: inherit; padding: 1px;
      background: linear-gradient(140deg, rgba(255,255,255,0.52), rgba(198,255,74,0.34) 32%, rgba(255,255,255,0.06) 60%, rgba(0,255,195,0.24) 100%);
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      pointer-events: none;
    }

    .scroll-bar {
      position: fixed; top: 0; left: 0; z-index: 90; height: 2px; width: 0%;
      background: linear-gradient(90deg, var(--acid), var(--mint)); pointer-events: none;
    }

    /* ==================== HEADER ==================== */
    .site-header {
      position: fixed; inset: 0 0 auto 0; z-index: 60;
      transition: background 0.3s ease, border-color 0.3s ease, color 0.3s ease;
      color: var(--ink);
    }
    .site-header.is-dark {
      background: rgba(20, 20, 20, 0.84);
      backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(255,255,255,0.07);
      color: #ffffff;
    }
    .header-inner {
      width: min(100% - 32px, 1360px); margin: 0 auto; height: 64px;
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
    }
    .header-left { display: flex; align-items: center; gap: 20px; min-width: 0; }
    .brand-link { display: inline-flex; align-items: center; gap: 9px; font-weight: 700; font-size: 16px; letter-spacing: -0.02em; white-space: nowrap; }
    .brand-link img { width: 28px; height: 28px; border-radius: 8px; display: block; }
    .nav-main { display: flex; align-items: center; gap: 4px; }
    .nav-item {
      display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 12px; border-radius: 999px;
      font-size: 13.5px; font-weight: 500; color: rgba(10,10,10,0.72); transition: background 0.2s, color 0.2s; white-space: nowrap;
    }
    .nav-item:hover { background: rgba(10,10,10,0.07); color: var(--ink); }
    .site-header.is-dark .nav-item { color: rgba(255,255,255,0.76); }
    .site-header.is-dark .nav-item:hover { background: rgba(255,255,255,0.09); color: #fff; }
    .nav-promo {
      background: rgba(255,255,255,0.56); border: 1px solid rgba(10,10,10,0.10); color: var(--ink) !important; font-weight: 600;
      box-shadow: 0 1px 0 rgba(255,255,255,0.7) inset;
    }
    .nav-promo:hover { background: rgba(255,255,255,0.88) !important; }
    .site-header.is-dark .nav-promo { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.12); color: #fff !important; box-shadow: none; }
    .site-header.is-dark .nav-promo:hover { background: rgba(255,255,255,0.13) !important; border-color: rgba(198,255,74,0.35); }
    .micro-badge { font-size: 9px; font-weight: 800; letter-spacing: 0.04em; padding: 2px 5px; border-radius: 5px; line-height: 1; text-transform: uppercase; }
    .badge-pink { background: var(--pink); color: #0A0A0A; }
    .badge-acid { background: var(--acid); color: #0A0A0A; }

    .header-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .btn-header-sub {
      display: inline-flex; align-items: center; height: 36px; padding: 0 13px; border-radius: 999px;
      font-size: 13px; font-weight: 500; border: 1px solid rgba(10,10,10,0.16); background: rgba(255,255,255,0.42); color: var(--ink); transition: all 0.2s;
    }
    .btn-header-sub:hover { background: rgba(255,255,255,0.8); }
    .site-header.is-dark .btn-header-sub { border-color: rgba(255,255,255,0.15); background: transparent; color: rgba(255,255,255,0.8); }
    .btn-header-cta {
      display: inline-flex; align-items: center; gap: 7px; height: 36px; padding: 0 15px; border-radius: 999px;
      font-size: 13px; font-weight: 600; background: #0B0B0B; color: #fff; transition: all 0.2s; white-space: nowrap;
    }
    .btn-header-cta:hover { background: #000; transform: translateY(-1px); }
    .site-header.is-dark .btn-header-cta { background: var(--acid); color: var(--ink); }
    .site-header.is-dark .btn-header-cta:hover { background: var(--acid-soft); }

    /* ==================== 1. LUMINOUS BAMBOO-LIME HERO ==================== */
    .hero { position: relative; width: 100%; overflow: hidden; padding-top: 96px; color: var(--ink); }
    .hero::after {
      content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0.3; mix-blend-mode: soft-light;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");
    }
    .hero-bg { position: absolute; inset: 0; pointer-events: none; }
    .hero-base { position: absolute; inset: 0; background: linear-gradient(115deg, #B4F8D2 0%, #C6FAAB 26%, #D3FF75 56%, #CAFF5B 80%, #D9FF7A 100%); }
    .blob-a { position: absolute; left: -12%; top: -18%; width: 60%; height: 68%; border-radius: 50%; background: radial-gradient(circle at 40% 40%, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0) 62%); filter: blur(36px); mix-blend-mode: soft-light; animation: driftA 16s ease-in-out infinite; }
    .blob-b { position: absolute; left: -10%; bottom: -14%; width: 54%; height: 74%; border-radius: 50%; background: radial-gradient(circle at 45% 55%, #9CFFE0 0%, rgba(156,255,224,0) 66%); filter: blur(44px); opacity: 0.92; animation: driftB 21s ease-in-out infinite; }
    .blob-c { position: absolute; right: -10%; top: 8%; width: 56%; height: 68%; border-radius: 50%; background: radial-gradient(circle at 50% 50%, #D8FF5E 0%, rgba(216,255,94,0) 68%); filter: blur(50px); opacity: 0.92; animation: driftA 24s ease-in-out infinite reverse; }
    .hero-beam { position: absolute; left: 50%; top: 10%; width: 150%; height: 240px; transform: translateX(-50%) rotate(-6deg); opacity: 0.52; filter: blur(38px); background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 38%, rgba(255,255,255,0.35) 55%, transparent 78%); }
    .hero-vignette { position: absolute; inset: 0; background: radial-gradient(58% 46% at 50% 46%, rgba(255,255,255,0.52), transparent 72%); }

    /* Signature Meshy Architectural Dot-Matrix Overlay (crisp tactile dots over luminous gradient) */
    .dot-matrix {
      position: absolute; inset: 0; pointer-events: none; z-index: 1;
      background-image: radial-gradient(circle, rgba(24, 66, 16, 0.22) 1.25px, transparent 1.35px);
      background-size: 22px 22px;
      background-position: 11px 11px;
    }
    .dot-matrix-dark {
      position: absolute; inset: 0; pointer-events: none; z-index: 1;
      background-image: radial-gradient(circle, rgba(198, 255, 74, 0.085) 1px, transparent 1.15px);
      background-size: 24px 24px;
      -webkit-mask-image: radial-gradient(70% 70% at 50% 50%, #000 10%, transparent 90%);
      mask-image: radial-gradient(70% 70% at 50% 50%, #000 10%, transparent 90%);
    }

    .hero-panda-wrap { position: absolute; left: max(-10px, calc(50% - 700px)); bottom: 92px; z-index: 2; width: clamp(230px, 23vw, 345px); pointer-events: none; transition: transform 0.6s var(--ease); }
    .hero-panda-glow { position: absolute; inset: 14%; border-radius: 50%; background: rgba(143,204,42,0.28); filter: blur(55px); }
    .hero-panda-img { position: relative; width: 100%; height: auto; display: block; animation: floaty 7s ease-in-out infinite; filter: drop-shadow(0 34px 48px rgba(55,95,16,0.26)); user-select: none; }

    .hero-content { position: relative; z-index: 10; width: min(100% - 32px, 1180px); margin: 0 auto; display: flex; flex-direction: column; align-items: center; }
    .hero-pill {
      display: inline-flex; align-items: center; gap: 9px; padding: 6px 14px; border-radius: 999px;
      border: 1px solid rgba(10,10,10,0.10); background: rgba(255,255,255,0.58);
      box-shadow: 0 1px 0 rgba(255,255,255,0.7) inset; backdrop-filter: blur(12px);
      font-size: 13px; font-weight: 500; color: var(--ink); transition: background 0.2s;
    }
    .hero-pill:hover { background: rgba(255,255,255,0.86); }
    .pulse-dot { position: relative; width: 12px; height: 12px; display: inline-flex; align-items: center; justify-content: center; }
    .pulse-dot::before { content: ""; position: absolute; width: 8px; height: 8px; border-radius: 50%; background: var(--pink); animation: ping 1.8s cubic-bezier(0,0,0.2,1) infinite; opacity: 0.75; }
    .pulse-dot::after { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #D6317C; }

    .hero-h1 {
      margin: 22px 0 0; max-width: 860px; text-align: center; text-wrap: balance;
      font-size: clamp(32px, 4.6vw, 54px); font-weight: 700; line-height: 1.13; letter-spacing: -0.03em;
      background: linear-gradient(112deg, #0A0A0A 0%, #101408 38%, #2B3A10 58%, #0A0A0A 100%);
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }
    .hero-sub { margin: 14px 0 0; max-width: 650px; text-align: center; text-wrap: balance; font-size: 15px; line-height: 1.72; color: rgba(10,10,10,0.64); }

    .mode-switch { margin-top: 24px; display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; border: 1px solid rgba(10,10,10,0.10); background: rgba(255,255,255,0.38); backdrop-filter: blur(12px); }
    .mode-btn { height: 32px; padding: 0 15px; border-radius: 999px; font-size: 12.5px; font-weight: 600; color: rgba(10,10,10,0.58); transition: all 0.25s var(--ease); }
    .mode-btn:hover { color: var(--ink); }
    .mode-btn.active { background: #fff; color: var(--ink); box-shadow: 0 2px 8px rgba(0,0,0,0.08); }

    .composer-wrap { margin-top: 14px; width: 100%; max-width: 760px; }
    .composer-glass {
      position: relative; overflow: hidden; border-radius: 24px; border: 1px solid rgba(255,255,255,0.72);
      background: rgba(255,255,255,0.62); backdrop-filter: blur(22px) saturate(1.15); -webkit-backdrop-filter: blur(22px) saturate(1.15);
      box-shadow: 0 22px 64px -30px rgba(45,85,10,0.42), 0 1px 0 rgba(255,255,255,0.92) inset;
      padding: 18px 22px 16px; transition: background 0.25s, transform 0.25s var(--ease);
    }
    .composer-glass:focus-within { background: rgba(255,255,255,0.84); transform: scale(1.004); }
    .composer-sheen { position: absolute; inset: 0; pointer-events: none; overflow: hidden; border-radius: inherit; }
    .composer-sheen::after { content: ""; position: absolute; top: -20%; bottom: -20%; width: 32%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent); animation: sheenSweep 6.5s ease-in-out infinite; }
    .composer-row { position: relative; z-index: 1; display: flex; align-items: center; gap: 12px; }
    .composer-input { flex: 1; min-width: 0; border: 0; background: transparent; font-size: 15px; color: var(--ink); outline: none; padding: 6px 0; }
    .composer-input::placeholder { color: rgba(10,10,10,0.42); }
    .composer-code { position: relative; z-index: 1; margin: 0; padding: 10px 14px; border-radius: 14px; background: rgba(10,10,10,0.88); color: #E7F5D1; font-size: 12.5px; line-height: 1.65; overflow-x: auto; }
    .composer-foot { position: relative; z-index: 1; margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(10,10,10,0.08); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .quick-tags { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 12px; color: rgba(10,10,10,0.54); }
    .q-chip { padding: 4px 10px; border-radius: 999px; background: rgba(10,10,10,0.06); color: rgba(10,10,10,0.78); font-size: 12px; font-weight: 500; transition: all 0.2s; }
    .q-chip:hover { background: rgba(10,10,10,0.14); color: var(--ink); }

    .btn-ink-pill {
      display: inline-flex; align-items: center; gap: 9px; height: 42px; padding: 0 12px 0 20px; border-radius: 999px;
      background: #101010; color: #fff; font-size: 13.5px; font-weight: 600; transition: background 0.2s, transform 0.2s;
    }
    .btn-ink-pill:hover { background: #000; transform: translateY(-1px); }
    .btn-ink-arrow { width: 24px; height: 24px; border-radius: 50%; background: rgba(255,255,255,0.12); display: inline-flex; align-items: center; justify-content: center; }

    .hero-tabs { margin-top: 26px; display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; width: 100%; }
    .hero-tab {
      position: relative; height: 44px; padding: 0 20px; border-radius: 14px; font-size: 13.5px; font-weight: 600;
      background: rgba(10,10,10,0.08); color: rgba(10,10,10,0.72); transition: all 0.25s var(--ease);
    }
    .hero-tab:hover { background: rgba(10,10,10,0.13); color: var(--ink); }
    .hero-tab.active { background: rgba(255,255,255,0.92); color: var(--ink); box-shadow: 0 10px 24px -12px rgba(0,0,0,0.28); }
    .hero-tab.active::after { content: ""; position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%); width: 28px; height: 2.5px; border-radius: 999px; background: var(--acid-deep); }

    /* Curved Dark Marquee Curtain */
    .curtain { position: relative; z-index: 10; margin-top: 34px; width: 100%; overflow: hidden; border-radius: 30px 30px 0 0; background: #121212; padding: 26px 0 22px; color: #fff; }
    .curtain::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(198,255,74,0.55), transparent); }
    .curtain-glow { position: absolute; inset: 0 0 auto 0; height: 96px; pointer-events: none; background: radial-gradient(55% 100% at 50% 0%, rgba(198,255,74,0.12), transparent 72%); }
    .marquee-mask { overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent); mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent); }
    .marquee-track { display: flex; width: max-content; align-items: center; gap: 14px; padding-right: 14px; animation: marquee 42s linear infinite; }
    .marquee-mask:hover .marquee-track { animation-play-state: paused; }
    .marquee-item { display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 999px; background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.07); font-size: 13px; color: rgba(255,255,255,0.84); white-space: nowrap; transition: all 0.2s; }
    .marquee-item:hover { border-color: rgba(198,255,74,0.45); background: rgba(198,255,74,0.08); color: #fff; }
    .marquee-star { font-family: var(--font-mono); font-size: 11.5px; color: var(--acid); font-weight: 600; display: inline-flex; align-items: center; gap: 3px; }
    .trust-row { margin-top: 18px; display: flex; align-items: center; justify-content: center; gap: 28px; flex-wrap: wrap; font-size: 12.5px; color: rgba(255,255,255,0.56); }
    .trust-row strong { color: #fff; font-weight: 600; }
    .trust-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--acid); display: inline-block; margin-right: 7px; }

    /* ==================== DARK STAGE ==================== */
    .dark-stage { position: relative; background: var(--page); }
    .dark-top-glow { position: absolute; inset: 0 0 auto 0; height: 520px; pointer-events: none; background: radial-gradient(50% 60% at 50% 0%, rgba(198,255,74,0.09) 0%, transparent 70%); }

    /* ==================== 2. FEATURE TABS ==================== */
    .feature-section { position: relative; padding: 52px 0 32px; }
    .ft-switcher-wrap { display: flex; justify-content: center; margin-bottom: 22px; }
    .ft-switcher { display: inline-flex; gap: 6px; padding: 4px; border-radius: 15px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.06); }
    .ft-btn { height: 36px; padding: 0 20px; border-radius: 11px; font-size: 13.5px; font-weight: 600; color: rgba(255,255,255,0.48); transition: all 0.2s; }
    .ft-btn:hover { color: rgba(255,255,255,0.82); }
    .ft-btn.active { background: rgba(255,255,255,0.11); color: #fff; box-shadow: 0 1px 0 rgba(255,255,255,0.08) inset; }

    .ft-stage {
      position: relative; border-radius: 30px; background: #0C110D; overflow: hidden;
      min-height: 520px; padding: 44px;
      display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.15fr); gap: 36px; align-items: center;
    }
    .ft-spot {
      position: absolute; inset: 0; pointer-events: none;
      background:
        radial-gradient(460px circle at var(--mx, 72%) var(--my, 42%), rgba(198,255,74,0.12), transparent 65%),
        radial-gradient(80% 110% at 80% 45%, rgba(0,255,195,0.12) 0%, transparent 58%),
        radial-gradient(65% 85% at 10% 100%, rgba(198,255,74,0.12) 0%, transparent 60%);
    }
    .ft-left, .ft-right { position: relative; z-index: 2; }
    .ft-title { margin: 0; font-size: clamp(28px, 3.3vw, 42px); font-weight: 600; line-height: 1.12; letter-spacing: -0.025em; color: #fff; text-wrap: balance; }
    .ft-desc { margin: 20px 0 0; max-width: 390px; font-size: 14px; line-height: 1.75; color: rgba(255,255,255,0.56); }
    .btn-acid {
      margin-top: 28px; display: inline-flex; align-items: center; gap: 8px; height: 50px; padding: 0 32px; border-radius: 16px;
      background: var(--acid); color: var(--ink); font-size: 15px; font-weight: 650; transition: background 0.2s, transform 0.2s;
    }
    .btn-acid:hover { background: var(--acid-soft); transform: translateY(-1px); }
    .stage-visual { position: relative; border-radius: 22px; overflow: hidden; border: 1px solid rgba(255,255,255,0.09); background: #0A0E0B; box-shadow: 0 28px 80px -34px rgba(0,0,0,0.85); }
    .stage-visual img { width: 100%; height: auto; display: block; }

    .agent-mock { border-radius: 22px; border: 1px solid rgba(255,255,255,0.10); background: #1B1B1B; overflow: hidden; box-shadow: 0 30px 80px -32px rgba(0,0,0,0.85); }
    .agent-mock-bar { height: 38px; padding: 0 14px; border-bottom: 1px solid rgba(255,255,255,0.07); display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: rgba(255,255,255,0.45); }
    .dot-mac { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,0.18); }
    .agent-mock-body { display: grid; grid-template-columns: 1.05fr 0.95fr; }
    .agent-chat { border-right: 1px solid rgba(255,255,255,0.06); padding: 16px; display: flex; flex-direction: column; gap: 11px; }
    .chat-user { align-self: flex-end; max-width: 90%; padding: 9px 12px; border-radius: 14px 14px 4px 14px; background: rgba(255,255,255,0.08); font-size: 12px; color: rgba(255,255,255,0.82); }
    .chat-agent-head { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: rgba(255,255,255,0.62); }
    .chat-avatar { width: 20px; height: 20px; border-radius: 50%; background: var(--acid); color: #000; display: grid; place-items: center; font-size: 10px; font-weight: 800; }
    .chat-step { padding: 9px 11px; border-radius: 10px; background: rgba(255,255,255,0.04); font-size: 11.5px; }
    .chat-step b { display: block; color: rgba(255,255,255,0.88); font-weight: 600; }
    .chat-step span { color: rgba(255,255,255,0.45); font-size: 11px; }
    .agent-preview { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
    .agent-preview-img { position: relative; border-radius: 13px; overflow: hidden; }
    .agent-preview-img img { width: 100%; height: 210px; object-fit: cover; display: block; }
    .agent-status { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 10px; background: rgba(255,255,255,0.045); font-size: 11px; color: rgba(255,255,255,0.6); }

    /* ==================== 3. MESHY MCP-STYLE COMPACT SKILL BAR ==================== */
    .mcp-section { padding: 10px 0 20px; }
    .mcp-box { position: relative; overflow: hidden; border-radius: 18px; background: #141414; }
    .mcp-glow-l { position: absolute; left: -60px; top: -80px; width: 300px; height: 240px; border-radius: 50%; background: rgba(198,255,74,0.11); filter: blur(70px); pointer-events: none; }
    .mcp-glow-r { position: absolute; right: -40px; bottom: -60px; width: 260px; height: 210px; border-radius: 50%; background: rgba(0,255,195,0.09); filter: blur(70px); pointer-events: none; }
    .mcp-head { position: relative; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding: 18px 22px; border-bottom: 1px solid rgba(255,255,255,0.07); }
    .mcp-head h3 { margin: 0; font-size: 17px; font-weight: 600; color: #fff; }
    .mcp-head p { margin: 4px 0 0; font-size: 12.5px; color: rgba(255,255,255,0.48); }
    .mcp-links { display: flex; flex-direction: column; gap: 5px; font-size: 12px; align-items: flex-end; }
    .mcp-links a { color: rgba(255,255,255,0.75); display: inline-flex; align-items: center; gap: 4px; transition: color 0.2s; }
    .mcp-links a:hover { color: var(--acid); }
    .mcp-body { position: relative; padding: 14px 18px; }
    .mcp-term { border-radius: 10px; border: 1px solid rgba(255,255,255,0.07); background: #0E0E0E; overflow: hidden; }
    .mcp-term-bar { display: flex; align-items: center; justify-content: space-between; padding: 7px 12px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 11px; color: rgba(255,255,255,0.38); }
    .mcp-copy { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 6px; font-size: 11px; color: rgba(255,255,255,0.52); transition: all 0.2s; }
    .mcp-copy:hover { background: rgba(255,255,255,0.08); color: #fff; }
    .mcp-pre { margin: 0; padding: 12px 14px; font-size: 12.5px; line-height: 1.7; color: rgba(255,255,255,0.74); overflow-x: auto; }
    .tok-p { color: rgba(198,255,74,0.75); user-select: none; }
    .tok-cmd { color: #fff; }
    .tok-flag { color: #AF89F8; }
    .tok-arg { color: #7ED6FF; }
    .tok-val { color: #FFB86B; }

    /* ==================== 4. LUMINOUS BAMBOO-LIME CRAFT BENTO ==================== */
    .craft-section { padding: 64px 0 12px; }
    .craft-shell {
      position: relative; overflow: hidden; border-radius: 30px; color: var(--ink);
      background: linear-gradient(122deg, #B6F9D3 0%, #C9FBA8 30%, #D3FF6D 62%, #CBFF58 88%, #DCFF8A 100%);
      padding: 32px 32px 26px;
    }
    .craft-orb-r { position: absolute; right: -96px; top: -96px; width: 420px; height: 420px; border-radius: 50%; background: rgba(255,255,255,0.62); filter: blur(80px); pointer-events: none; }
    .craft-orb-l { position: absolute; left: -80px; bottom: 0; width: 360px; height: 360px; border-radius: 50%; background: rgba(155,255,210,0.72); filter: blur(80px); pointer-events: none; }
    .craft-inner { position: relative; z-index: 2; }
    .craft-tabs { display: flex; justify-content: center; }
    .craft-tab-group { display: inline-flex; gap: 4px; padding: 3px; border-radius: 14px; background: rgba(0,0,0,0.06); }
    .craft-tab { height: 34px; padding: 0 20px; border-radius: 11px; font-size: 13px; font-weight: 600; color: rgba(0,0,0,0.48); transition: all 0.2s; }
    .craft-tab.active { background: rgba(255,255,255,0.78); color: var(--ink); box-shadow: 0 4px 14px -8px rgba(0,0,0,0.4); }
    .craft-head { margin-top: 24px; text-align: center; }
    .craft-head h2 { margin: 0 auto; max-width: 820px; text-wrap: balance; font-size: clamp(28px, 3.8vw, 46px); font-weight: 650; line-height: 1.12; letter-spacing: -0.025em; }
    .craft-head p { margin: 14px auto 0; max-width: 600px; font-size: 14px; line-height: 1.72; color: rgba(0,0,0,0.6); }

    .bento-2 { margin-top: 32px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .bento-visual {
      position: relative; height: 310px; overflow: hidden; border-radius: 22px;
      box-shadow: 0 24px 60px -30px rgba(20,60,30,0.42);
      transition: transform 0.45s var(--ease);
    }
    .bento-visual:hover { transform: translateY(-4px); }
    .bento-visual img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .bento-v-a { background: linear-gradient(135deg, #0E1B16, #142B22); }
    .bento-v-b { background: linear-gradient(135deg, #C8FFDC, #E4FFD0, #9BF0FF); }
    .spec-float {
      position: absolute; left: 18px; top: 18px; width: 224px; border-radius: 16px;
      border: 1px solid rgba(255,255,255,0.12); background: rgba(16, 36, 29, 0.92);
      padding: 14px 16px; color: #fff; backdrop-filter: blur(12px);
      box-shadow: 0 18px 40px -18px rgba(0,0,0,0.6);
    }
    .spec-float-k { font-size: 11px; color: rgba(255,255,255,0.5); margin-bottom: 8px; }
    .spec-row { display: flex; justify-content: space-between; font-size: 12px; padding: 3px 0; }
    .spec-row span:first-child { color: rgba(255,255,255,0.58); }
    .spec-row strong { font-weight: 600; color: var(--acid); font-family: var(--font-mono); }
    .bento-badge-bl { position: absolute; left: 16px; bottom: 16px; display: inline-flex; align-items: center; gap: 7px; padding: 6px 12px; border-radius: 999px; background: rgba(10,10,10,0.82); color: #fff; font-size: 11.5px; font-weight: 500; }
    .bento-badge-tr { position: absolute; right: 16px; top: 16px; padding: 5px 11px; border-radius: 9px; background: rgba(10,10,10,0.78); color: #fff; font-size: 11.5px; font-weight: 600; }

    .bento-soft {
      border-radius: 22px; background: rgba(233, 255, 228, 0.78); backdrop-filter: blur(12px);
      padding: 24px 26px; border: 1px solid rgba(255,255,255,0.65);
      transition: transform 0.4s var(--ease);
    }
    .bento-soft:hover { transform: translateY(-3px); }
    .bento-soft h3 { margin: 0; font-size: 18px; font-weight: 650; }
    .bento-soft p { margin: 9px 0 0; font-size: 13px; line-height: 1.72; color: rgba(0,0,0,0.62); }
    .bento-chips { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 7px; }
    .bento-chips span { padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,0.75); font-size: 11.5px; color: rgba(0,0,0,0.66); font-weight: 500; }

    /* Eco 3-Col Pastel Bento (Tab 2) */
    .bento-3 { margin-top: 32px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .eco-pastel {
      border-radius: 22px; padding: 22px; display: flex; flex-direction: column; gap: 10px;
      transition: transform 0.4s var(--ease);
    }
    .eco-pastel:hover { transform: translateY(-4px); }
    .eco-p1 { background: #E6FFD9; }
    .eco-p2 { background: #DFF6FF; }
    .eco-p3 { background: #FFF6D9; }
    .eco-pastel img { width: 100%; height: 170px; object-fit: cover; border-radius: 14px; margin-top: 6px; }
    .eco-pastel h3 { margin: 0; font-size: 18px; font-weight: 700; display: flex; align-items: center; justify-content: space-between; }
    .eco-pastel p { margin: 0; font-size: 12.8px; line-height: 1.68; color: rgba(0,0,0,0.6); }

    /* Dark Traffic Promo Strip inside Lime Bento (Prompts + Showcase!) */
    .craft-dark-bar {
      margin-top: 14px; border-radius: 22px; background: #111111; color: #fff;
      padding: 18px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
    }
    .craft-dark-l { display: flex; align-items: center; gap: 14px; }
    .craft-dark-ico { width: 42px; height: 42px; border-radius: 50%; background: var(--acid); color: var(--ink); display: grid; place-items: center; flex-shrink: 0; }
    .craft-dark-btns { display: flex; gap: 10px; flex-wrap: wrap; }
    .craft-dark-btn {
      display: inline-flex; align-items: center; gap: 7px; height: 40px; padding: 0 18px; border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.16); color: #fff; font-size: 13px; font-weight: 600; transition: all 0.2s;
    }
    .craft-dark-btn:hover { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.34); }
    .craft-dark-btn.is-acid { background: var(--acid); color: var(--ink); border-color: var(--acid); }
    .craft-dark-btn.is-acid:hover { background: var(--acid-soft); }

    /* ==================== 5. SUNSET STATS + VISUAL SHOWCASE STRIP ==================== */
    .stats-section { position: relative; padding: 72px 0 28px; overflow: hidden; }
    .stats-title { margin: 0; text-align: center; font-size: clamp(26px, 3vw, 36px); font-weight: 600; letter-spacing: -0.02em; color: #fff; }
    .stats-grid {
      margin-top: 36px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px;
      border-top: 1px solid rgba(255,255,255,0.08); border-bottom: 1px solid rgba(255,255,255,0.08);
      padding: 40px 0;
    }
    .stat-item { display: flex; flex-direction: column; align-items: center; text-align: center; }
    .stat-num {
      font-size: clamp(44px, 5vw, 58px); font-weight: 600; line-height: 1; letter-spacing: -0.03em;
      -webkit-background-clip: text; background-clip: text; color: transparent; font-variant-numeric: tabular-nums;
    }
    .stat-1 { background-image: linear-gradient(130deg, #FFF6D6 0%, #FFD166 48%, #FF9F1C 100%); }
    .stat-2 { background-image: linear-gradient(130deg, #FFD9B0 0%, #FF9F5A 48%, #FF6B35 100%); }
    .stat-3 { background-image: linear-gradient(130deg, #FFC6DA 0%, #FF7CA8 48%, #FF3D77 100%); }
    .stat-label { margin-top: 10px; font-size: 13px; color: rgba(255,255,255,0.46); }

    /* Visual Portrait Marquee (Meshy CommunityStrip DNA) */
    .strip-section { padding: 44px 0 24px; overflow: hidden; }
    .strip-head { text-align: center; display: flex; flex-direction: column; align-items: center; }
    .strip-head h2 { margin: 0; font-size: clamp(30px, 4vw, 46px); font-weight: 600; line-height: 1.12; letter-spacing: -0.025em; color: #fff; }
    .strip-track-wrap { margin-top: 38px; overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent); mask-image: linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent); }
    .strip-track { display: flex; width: max-content; gap: 14px; padding-right: 14px; animation: marquee 48s linear infinite; }
    .strip-track-wrap:hover .strip-track { animation-play-state: paused; }
    .visual-card {
      position: relative; width: 296px; height: 376px; flex-shrink: 0; overflow: hidden; border-radius: 20px;
      background: #1A1A1A; border: 1px solid rgba(255,255,255,0.07);
      transition: transform 0.5s var(--ease), border-color 0.4s;
    }
    .visual-card:hover { transform: translateY(-6px); border-color: rgba(198,255,74,0.38); }
    .visual-card img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.85s var(--ease); }
    .visual-card:hover img { transform: scale(1.06); }
    .visual-card::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(180deg, rgba(16,16,16,0) 38%, rgba(8,8,8,0.88) 100%);
    }
    .visual-card-sheen {
      position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.45s;
      background: linear-gradient(140deg, rgba(198,255,74,0.22), transparent 48%);
    }
    .visual-card:hover .visual-card-sheen { opacity: 1; }
    .visual-card-top {
      position: absolute; left: 12px; right: 12px; top: 12px; z-index: 2;
      display: flex; justify-content: space-between; align-items: center;
    }
    .vc-pill { padding: 4px 10px; border-radius: 999px; background: rgba(10,10,10,0.62); backdrop-filter: blur(10px); font-size: 11px; color: rgba(255,255,255,0.86); }
    .vc-star { padding: 4px 9px; border-radius: 999px; background: rgba(198,255,74,0.18); border: 1px solid rgba(198,255,74,0.35); backdrop-filter: blur(10px); font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: var(--acid); }
    .visual-card-bot { position: absolute; inset: auto 0 0 0; z-index: 2; padding: 16px; }
    .vc-name { font-size: 17px; font-weight: 700; color: #fff; }
    .vc-line { margin-top: 4px; font-size: 12.5px; line-height: 1.5; color: rgba(255,255,255,0.72); }

    /* ==================== 6. CLEAN DE-AI-IFIED 48-REPORT DIRECTORY ==================== */
    .discover-section { padding: 68px 0 36px; }
    .discover-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
    .discover-head h2 { margin: 0; font-size: clamp(26px, 3vw, 34px); font-weight: 600; letter-spacing: -0.025em; color: #fff; }
    .discover-head p { margin: 6px 0 0; font-size: 13.5px; color: rgba(255,255,255,0.46); max-width: 620px; }

    .sticky-filter {
      position: sticky; top: 64px; z-index: 35; margin: 0 -16px 22px; padding: 12px 16px;
      background: rgba(24,24,24,0.88); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      border-bottom: 1px solid rgba(255,255,255,0.06);
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    }
    .cat-bar { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .cat-pill { height: 32px; padding: 0 12px; border-radius: 999px; font-size: 12.5px; color: rgba(255,255,255,0.48); transition: all 0.2s; }
    .cat-pill:hover { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.85); }
    .cat-pill.active { background: rgba(255,255,255,0.12); color: #fff; font-weight: 600; }
    .cat-pill .cnt { margin-left: 4px; font-size: 11px; opacity: 0.6; }

    .filter-tools { display: flex; align-items: center; gap: 8px; }
    .dark-search { display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 11px; border-radius: 10px; background: rgba(255,255,255,0.06); border: 1px solid transparent; }
    .dark-search:focus-within { border-color: rgba(198,255,74,0.4); background: rgba(255,255,255,0.08); }
    .dark-search input { width: 175px; border: 0; background: transparent; color: #fff; font-size: 12.5px; outline: none; }
    .dark-search input::placeholder { color: rgba(255,255,255,0.32); }
    .dark-select { height: 34px; padding: 0 10px; border-radius: 10px; background: rgba(255,255,255,0.06); border: 0; color: rgba(255,255,255,0.78); font-size: 12.5px; outline: none; }

    /* Minimalist Editorial Cards — ZERO box-in-box AI clutter */
    .dir-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .dir-card {
      border-radius: 20px; background: #151515; border: 1px solid rgba(255,255,255,0.065);
      transition: transform 0.35s var(--ease), border-color 0.25s, background 0.25s;
    }
    .dir-card:hover { transform: translateY(-3px); border-color: rgba(198,255,74,0.32); background: #1A1A1A; }
    .dir-card-link { display: flex; flex-direction: column; height: 100%; padding: 20px 20px 18px; }
    .dir-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .dir-repo { font-family: var(--font-mono); font-size: 11.5px; color: rgba(255,255,255,0.38); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dir-star { display: inline-flex; align-items: center; gap: 4px; font-family: var(--font-mono); font-size: 11.5px; color: rgba(255,255,255,0.58); flex-shrink: 0; }
    .dir-star.is-mega { color: var(--acid); font-weight: 600; }
    .dir-title {
      margin: 12px 0 0; font-size: 16px; font-weight: 600; line-height: 1.44; color: #F5F5F5;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .dir-sep { opacity: 0.4; }
    .dir-card:hover .dir-title { color: #ffffff; }
    .dir-excerpt {
      margin: 10px 0 0; font-size: 13px; line-height: 1.62; color: rgba(255,255,255,0.48);
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .dir-foot {
      margin-top: auto; padding-top: 16px; display: flex; align-items: center; justify-content: space-between;
      font-size: 12px; color: rgba(255,255,255,0.36);
    }
    .dir-arrow { display: inline-flex; align-items: center; gap: 3px; color: rgba(255,255,255,0.55); transition: color 0.2s, transform 0.2s; }
    .dir-card:hover .dir-arrow { color: var(--acid); transform: translateX(2px); }

    .load-more-wrap { margin-top: 30px; display: flex; justify-content: center; }
    .btn-load-more {
      display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 28px; border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.04); color: #fff; font-size: 13.5px; font-weight: 600; transition: all 0.2s;
    }
    .btn-load-more:hover { border-color: var(--acid); background: var(--acid); color: var(--ink); }
    .empty-state { display: none; text-align: center; padding: 56px 20px; border-radius: 20px; border: 1px dashed rgba(255,255,255,0.12); color: rgba(255,255,255,0.5); }

    /* ==================== 7. MESHY SHOW-STOPPING AURORA CTA + CURVED LIME FOOTER ==================== */
    .cta-section { position: relative; overflow: hidden; padding: 92px 0 116px; text-align: center; }
    .cta-aurora {
      position: absolute; left: 50%; top: 50%; width: 640px; height: 280px; transform: translate(-50%, -50%);
      border-radius: 50%; background: radial-gradient(circle, rgba(198,255,74,0.22), rgba(0,255,195,0.08) 55%, transparent 72%);
      filter: blur(55px); pointer-events: none;
    }
    .cta-inner { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; }
    .cta-panda-badge {
      width: 92px; height: 92px; border-radius: 28px; overflow: hidden;
      border: 1px solid rgba(198,255,74,0.35); box-shadow: 0 20px 50px -16px rgba(198,255,74,0.35);
      margin-bottom: 24px;
    }
    .cta-panda-badge img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .cta-h2 {
      margin: 0; font-size: clamp(40px, 6.2vw, 72px); font-weight: 650; line-height: 1.05; letter-spacing: -0.035em;
      background: linear-gradient(120deg, #FFFFFF 0%, #E9FFB0 40%, #C6FF4A 64%, #8CFFD0 100%);
      background-size: 200% 200%; animation: gradientPan 9s ease infinite;
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }
    .cta-p { margin: 16px 0 0; max-width: 540px; font-size: 14.5px; color: rgba(255,255,255,0.52); line-height: 1.7; }
    .cta-btns { margin-top: 30px; display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
    .btn-cta-acid {
      display: inline-flex; align-items: center; gap: 9px; height: 52px; padding: 0 30px; border-radius: 999px;
      background: var(--acid); color: var(--ink); font-size: 15px; font-weight: 700; transition: all 0.2s;
    }
    .btn-cta-acid:hover { background: var(--acid-soft); transform: translateY(-2px); }
    .btn-cta-ghost {
      display: inline-flex; align-items: center; gap: 8px; height: 52px; padding: 0 26px; border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.04); color: #fff; font-size: 15px; font-weight: 600; transition: all 0.2s;
    }
    .btn-cta-ghost:hover { border-color: rgba(255,255,255,0.4); background: rgba(255,255,255,0.1); }

    /* Full-Bleed Curved Bamboo-Lime Footer (Exact Meshy SiteFooter Soul!) */
    .lime-footer {
      position: relative; overflow: hidden; border-radius: 30px 30px 0 0; color: var(--ink);
      background: linear-gradient(118deg, #B5F8D3 0%, #C7FAAC 30%, #D2FF70 60%, #CAFF5A 86%, #DAFF84 100%);
    }
    .lime-footer::before { content: ""; position: absolute; inset: 0 0 auto 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.92), transparent); }
    .lf-orb-1 { position: absolute; left: 50%; top: -120px; width: 880px; height: 300px; transform: translateX(-50%); border-radius: 50%; background: rgba(255,255,255,0.52); filter: blur(90px); pointer-events: none; animation: driftA 22s ease-in-out infinite; }
    .lf-orb-2 { position: absolute; right: -64px; bottom: 0; width: 380px; height: 380px; border-radius: 50%; background: rgba(155,255,210,0.62); filter: blur(110px); pointer-events: none; }
    .lf-inner { position: relative; z-index: 2; padding: 54px 0 0; }
    .lf-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 36px; }
    .lf-brand { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 800; letter-spacing: -0.02em; }
    .lf-brand img { width: 30px; height: 30px; border-radius: 8px; }
    .lf-bio { margin: 12px 0 0; max-width: 320px; font-size: 13px; line-height: 1.7; color: rgba(10,10,10,0.66); }
    .lf-col-title { font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: rgba(10,10,10,0.44); margin-bottom: 12px; }
    .lf-links { display: flex; flex-direction: column; gap: 8px; }
    .lf-links a { font-size: 13px; color: rgba(10,10,10,0.74); transition: color 0.15s; }
    .lf-links a:hover { color: #000; text-decoration: underline; }
    .lf-notice {
      margin-top: 38px; padding: 14px 18px; border-radius: 14px;
      background: rgba(255,255,255,0.42); border: 1px solid rgba(10,10,10,0.08);
      font-size: 12px; line-height: 1.68; color: rgba(10,10,10,0.66);
    }
    .lf-notice a { color: #000; font-weight: 600; text-decoration: underline; }
    .lf-bottom {
      margin-top: 24px; padding: 18px 0 26px; border-top: 1px solid rgba(10,10,10,0.10);
      display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
      font-size: 12px; color: rgba(10,10,10,0.58);
    }
    .lf-bottom-links { display: flex; gap: 18px; flex-wrap: wrap; }
    .lf-bottom-links a:hover { color: #000; }

    @media (max-width: 1120px) {
      .hero-panda-wrap { display: none; }
      .ft-stage { grid-template-columns: 1fr; padding: 28px; min-height: auto; }
      .bento-2, .bento-3, .dir-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .lf-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 720px) {
      .hide-sm { display: none !important; }
      .header-inner { height: 58px; gap: 8px; }
      .nav-item { padding: 0 9px; font-size: 12px; height: 32px; }
      .btn-header-cta { padding: 0 11px; font-size: 12px; height: 32px; }
      .hero { padding-top: 78px; }
      .hero-h1 { font-size: 28px; }
      .bento-2, .bento-3, .dir-grid, .stats-grid, .lf-grid, .agent-mock-body { grid-template-columns: 1fr; }
      .craft-shell { padding: 22px 18px; }
      .bento-visual { height: 240px; }
      .sticky-filter { top: 58px; }
      .dark-search input { width: 130px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .blob-a, .blob-b, .blob-c, .hero-panda-img, .marquee-track, .strip-track, .composer-sheen::after, .pulse-dot::before, .cta-h2, .lf-orb-1 { animation: none !important; }
    }
  </style>
</head>
<body>
  <div class="scroll-bar" id="scrollBar" aria-hidden="true"></div>

  <!-- HEADER (Top traffic links: 提示词库 & AI 作品展) -->
  <header class="site-header" id="siteHeader">
    <div class="header-inner">
      <div class="header-left">
        <a class="brand-link" href="/">
          <img src="/brand/panda-keycap-icon.png" alt="Panda AI" width="28" height="28" />
          <span>Panda AI</span>
        </a>
        <nav class="nav-main" aria-label="主导航">
          <a class="nav-item hide-sm" href="#discover">拆解笔记</a>
          <a class="nav-item hide-sm" href="#skill">开源 Skill</a>
          <a class="nav-item nav-promo" href="${PROMPTS_URL}" target="_blank" rel="noopener noreferrer">
            <span>提示词库</span>
            <span class="micro-badge badge-pink">HOT</span>
          </a>
          <a class="nav-item nav-promo" href="${SHOWCASE_URL}" target="_blank" rel="noopener noreferrer">
            <span>AI 作品展</span>
            <span class="micro-badge badge-acid">ARENA</span>
          </a>
        </nav>
      </div>
      <div class="header-right">
        <a class="btn-header-sub hide-sm" href="${STYLES_URL}" target="_blank" rel="noopener noreferrer">设计令牌库</a>
        <a class="btn-header-cta" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>
          <span>GitHub</span>
        </a>
      </div>
    </div>
  </header>

  <!-- 1. LUMINOUS BAMBOO-LIME HERO + FLOATING 3D PANDA -->
  <section class="hero" id="heroScene">
    <div class="hero-bg" aria-hidden="true">
      <div class="hero-base"></div>
      <div class="blob-a"></div>
      <div class="blob-b"></div>
      <div class="blob-c"></div>
      <div class="hero-beam"></div>
      <div class="hero-vignette"></div>
      <div class="dot-matrix"></div>
    </div>

    <div class="hero-panda-wrap" id="heroPanda" aria-hidden="true">
      <div class="hero-panda-glow"></div>
      <img class="hero-panda-img" src="/brand/art/hero-panda.webp" alt="" width="837" height="1032" draggable="false" />
    </div>

    <div class="hero-content">
      <a class="hero-pill" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">
        <span class="pulse-dot" aria-hidden="true"></span>
        <span>已开源 ${reports.length} 份 AI 产品拆解学习笔记 · MIT 免费共享</span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
      </a>

      <h1 class="hero-h1">今天想看哪款<span style="white-space:nowrap">开源 AI 产品</span>的拆解？</h1>
      <p class="hero-sub">
        帮产品经理和独立开发者更轻松看懂 GitHub 热门项目：用产品语言整理约 <strong>65% 功能旅程与隐性边界 + 35% 定位与增长观察</strong>，附原生 SVG 架构图与开源 Skill。
      </p>

      <div class="mode-switch" role="tablist" aria-label="快捷入口模式">
        <button type="button" class="mode-btn active" data-mode="search">搜索 ${reports.length} 份笔记</button>
        <button type="button" class="mode-btn" data-mode="run">拆解新仓库</button>
        <button type="button" class="mode-btn" data-mode="install">安装 Skill</button>
      </div>

      <div class="composer-wrap">
        <div class="composer-glass grad-border">
          <div class="composer-sheen" aria-hidden="true"></div>
          <div id="modeSearch">
            <div class="composer-row">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(10,10,10,0.48)" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input id="heroSearchInput" class="composer-input" type="search" placeholder="输入项目名或产品机制，如 Claude Code、画布、记忆、时间线、SEO…" aria-label="搜索开源产品拆解笔记" />
            </div>
            <div class="composer-foot">
              <div class="quick-tags">
                <span>热门拆解：</span>
                ${quickPicks.map((q) => `<a class="q-chip" href="${esc(q.url)}">${esc(q.name)}</a>`).join('')}
              </div>
              <button type="button" class="btn-ink-pill" id="heroSearchGo">
                <span>浏览笔记</span>
                <span class="btn-ink-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span>
              </button>
            </div>
          </div>

          <div id="modeRun" hidden>
            <div class="composer-row">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(10,10,10,0.5)" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
              <input id="heroRepoInput" class="composer-input" type="text" value="pingdotgg/t3code" placeholder="输入任意 GitHub owner/repo" aria-label="输入 GitHub 仓库名" />
            </div>
            <pre class="composer-code" id="heroRunCmd">./scripts/run-codex-teardown.sh pingdotgg/t3code</pre>
            <div class="composer-foot">
              <div class="quick-tags"><span>配合开源 <code>open-product-notes</code> 仓库一键生成单文件 HTML 笔记</span></div>
              <button type="button" class="btn-ink-pill" id="heroCopyRun">
                <span>复制运行命令</span>
                <span class="btn-ink-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></span>
              </button>
            </div>
          </div>

          <div id="modeInstall" hidden>
            <pre class="composer-code">git clone ${GITHUB_REPO}.git &amp;&amp; cd open-product-notes
cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown
cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown</pre>
            <div class="composer-foot">
              <div class="quick-tags"><span>兼容 Claude Code · OpenAI Codex · Cursor · Antigravity</span></div>
              <button type="button" class="btn-ink-pill" id="heroCopyInstall">
                <span>复制安装命令</span>
                <span class="btn-ink-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="hero-tabs" role="tablist" aria-label="快捷赛道切换">
        <button type="button" class="hero-tab active" data-jump-cat="all">全部 ${reports.length} 份</button>
        <button type="button" class="hero-tab" data-jump-cat="coding">编程 Agent (${catCounts.coding || 0})</button>
        <button type="button" class="hero-tab" data-jump-cat="infra">Agent 基础设施 (${catCounts.infra || 0})</button>
        <button type="button" class="hero-tab" data-jump-cat="media">AI 视频与剪辑 (${catCounts.media || 0})</button>
        <button type="button" class="hero-tab" data-jump-cat="design">AI 设计与画布 (${catCounts.design || 0})</button>
      </div>
    </div>

    <div class="curtain">
      <div class="curtain-glow" aria-hidden="true"></div>
      <div class="marquee-mask">
        <div class="marquee-track">
          ${[...topMarquee, ...topMarquee]
            .map(
              (r) =>
                `<a class="marquee-item" href="${esc(r.url)}"><span>${esc(r.name)}</span><span class="marquee-star"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"/></svg>${esc(r.stars)}</span></a>`
            )
            .join('')}
        </div>
      </div>
      <div class="trust-row">
        <span><span class="trust-dot"></span><strong>${reports.length} 份</strong> 公开产品学习笔记</span>
        <span><span class="trust-dot"></span>参考项目累计 <strong>${totalStarsW} 万+</strong> GitHub Stars</span>
        <span><span class="trust-dot"></span><strong>MIT 开源</strong> · 零开发黑话 · 欢迎指正</span>
      </div>
    </div>
  </section>

  <!-- DARK STAGE -->
  <main class="dark-stage">
    <div class="dark-top-glow" aria-hidden="true"></div>

    <!-- 2. FEATURE TABS -->
    <section class="feature-section">
      <div class="shell">
        <div class="ft-switcher-wrap">
          <div class="ft-switcher" role="tablist">
            <button type="button" class="ft-btn active" data-ft="perspective">65 / 35 产品视角</button>
            <button type="button" class="ft-btn" data-ft="agent">Agent 拆解工作台</button>
          </div>
        </div>

        <div class="ft-stage grad-border" id="ftStage">
          <div class="ft-spot" aria-hidden="true"></div>
          <div class="dot-matrix-dark" aria-hidden="true"></div>

          <div class="ft-left" id="ftLeft1">
            <h2 class="ft-title">用产品经理的语言，<br />读懂源码里的巧思</h2>
            <p class="ft-desc">
              README 往往只讲亮点，技术解析又偏重实现。我们试着把两者的断层补上：从公开源码、配置与社区讨论里，把真正拉开体验差距的设计整理成离线可读的学习笔记。
            </p>
            <a class="btn-acid" href="#discover">
              <span>浏览全部 ${reports.length} 份笔记</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </a>
          </div>
          <div class="ft-right" id="ftRight1">
            <div class="stage-visual">
              <img src="/brand/art/stage-panda-blueprint.webp" alt="Panda AI 3D 产品蓝图研读场景" width="1400" height="1050" loading="lazy" />
            </div>
          </div>

          <div class="ft-left" id="ftLeft2" hidden>
            <h2 class="ft-title">和 Agent 一起，<br />把仓库做成学习笔记</h2>
            <p class="ft-desc">
              将开源的 <code>pm-repo-teardown</code> Skill 放进 Claude Code、Codex 或 Cursor，给它任意你想研究的公开 GitHub 仓库，自动输出带产品视角 SVG 图的离线 HTML 笔记。
            </p>
            <a class="btn-acid" href="#skill">
              <span>获取开源 Skill</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </a>
          </div>
          <div class="ft-right" id="ftRight2" hidden>
            <div class="agent-mock">
              <div class="agent-mock-bar">
                <span class="dot-mac"></span><span class="dot-mac"></span><span class="dot-mac"></span>
                <span style="margin-left:6px">pm-repo-teardown · 拆解工作台</span>
              </div>
              <div class="agent-mock-body">
                <div class="agent-chat">
                  <div class="chat-user">帮我用产品视角拆解 pingdotgg/t3code，输出单文件交互笔记</div>
                  <div class="chat-agent-head"><span class="chat-avatar">P</span><span>Panda Teardown Agent</span></div>
                  <div class="chat-step"><b>① 梳理用户旅程与首次价值</b><span>提炼多 Agent 并行派活与手机审批闭环</span></div>
                  <div class="chat-step"><b>② 还原 7 项反向 PRD 与防呆</b><span>过滤代码术语，保留交互边界与恢复路径</span></div>
                  <div class="chat-step"><b>③ 绘制 4 张产品视角 SVG 图</b><span>正交折线 · 0 阴影 · 离线可搜索 HTML</span></div>
                </div>
                <div class="agent-preview">
                  <div class="agent-preview-img">
                    <img src="/brand/art/stage-agent-preview.webp" alt="Panda Agent 生成产品蓝图预览" width="1200" height="900" loading="lazy" />
                  </div>
                  <div class="agent-status">
                    <span style="color:var(--acid)">● 已生成离线报告</span>
                    <span>0 开发黑话</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. MESHY MCP-STYLE COMPACT SKILL BAR -->
    <section class="mcp-section" id="skill">
      <div class="shell">
        <div class="mcp-box grad-border">
          <div class="mcp-glow-l" aria-hidden="true"></div>
          <div class="mcp-glow-r" aria-hidden="true"></div>
          <div class="mcp-head">
            <div>
              <h3>在你的 AI Agent 中使用 pm-repo-teardown Skill</h3>
              <p>克隆仓库并复制 Skill 到 Claude Code、Codex 或 Cursor，即可对任意开源项目跑出同等结构的产品拆解笔记。</p>
            </div>
            <div class="mcp-links">
              <a href="${GITHUB_REPO}/blob/main/skills/pm-repo-teardown/SKILL.md" target="_blank" rel="noopener noreferrer">查看 SKILL.md 规范 ↗</a>
              <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">访问 GitHub 仓库（默认中文）↗</a>
            </div>
          </div>
          <div class="mcp-body">
            <div class="mcp-term">
              <div class="mcp-term-bar">
                <span>bash · Claude Code / Codex / Cursor</span>
                <button type="button" class="mcp-copy" id="copySkillBtn">复制命令</button>
              </div>
              <pre class="mcp-pre"><span class="tok-p">$ </span><span class="tok-cmd">git clone</span> <span class="tok-arg">${GITHUB_REPO}.git</span> &amp;&amp; <span class="tok-cmd">cp -R</span> open-product-notes/skills/pm-repo-teardown <span class="tok-val">~/.codex/skills/</span> <span class="tok-flag">&amp;&amp;</span> ./open-product-notes/scripts/run-codex-teardown.sh <span class="tok-arg">pingdotgg/t3code</span></pre>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. MESHY LUMINOUS BAMBOO-LIME CRAFT BENTO -->
    <section class="craft-section">
      <div class="shell">
        <div class="craft-shell grad-border">
          <div class="craft-orb-r" aria-hidden="true"></div>
          <div class="craft-orb-l" aria-hidden="true"></div>
          <div class="dot-matrix" aria-hidden="true"></div>
          <div class="craft-inner">
            <div class="craft-tabs">
              <div class="craft-tab-group" role="tablist">
                <button type="button" class="craft-tab active" data-craft="method">拆解标准与质量</button>
                <button type="button" class="craft-tab" data-craft="matrix">Panda AI 生态矩阵</button>
              </div>
            </div>

            <!-- Craft Tab 1: Method & Quality Bento -->
            <div id="craftMethod">
              <div class="craft-head">
                <h2>专为产品经理打磨的开源阅读方式</h2>
                <p>每一份公开笔记都按统一结构自动核验——无开发黑话堆砌、无系统 Emoji、全部内联 SVG 产品图，打开即读。</p>
              </div>

              <div class="bento-2">
                <div class="bento-visual bento-v-a">
                  <img src="/brand/art/stage-panda-blueprint.webp" alt="产品拆解质量体检" loading="lazy" />
                  <div class="spec-float">
                    <div class="spec-float-k">单份笔记质检清单</div>
                    <div class="spec-row"><span>产品语言占比</span><strong>100%</strong></div>
                    <div class="spec-row"><span>功能体验与防呆</span><strong>65%</strong></div>
                    <div class="spec-row"><span>定位与增长观察</span><strong>35%</strong></div>
                    <div class="spec-row"><span>原生 SVG 产品图</span><strong>3–4 张</strong></div>
                  </div>
                  <div class="bento-badge-bl">65 / 35 产品视角框架</div>
                </div>

                <div class="bento-visual bento-v-b">
                  <img src="/brand/art/bento-prompts-showcase.webp" alt="Panda AI 提示词与作品生态" loading="lazy" />
                  <span class="bento-badge-tr">Offline HTML</span>
                  <div class="bento-badge-bl">目录吸顶 · 全文检索 · 亮暗切换</div>
                </div>
              </div>

              <div class="bento-2" style="margin-top:14px">
                <div class="bento-soft">
                  <h3>把隐性防呆与失败恢复写清楚</h3>
                  <p>很多开源项目真正的护城河藏在设置页默认值、异常降级和人机确认节点里。我们把这些“文档不怎么写、但用起来决定成败”的细节整理出来，方便直接画进原型。</p>
                  <div class="bento-chips">
                    <span>端到端旅程</span><span>反向 PRD</span><span>8 条异常边界</span><span>AI 防犯蠢门禁</span>
                  </div>
                </div>
                <div class="bento-soft">
                  <h3>谦虚记录，尊重每一份开源心血</h3>
                  <p>所有笔记均基于分析当日的公开仓库信息整理，仅作个人学习交流与分享。每篇都清晰标注原仓库并欢迎原作者或社区朋友随时提 Issue 勘误、补充或移除。</p>
                  <div class="bento-chips">
                    <span>MIT 开源共享</span><span>零源码搬运</span><span>直链原仓库</span><span>随时响应勘误</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Craft Tab 2: Panda AI Matrix Bento (Prompts + Showcase + Styles) -->
            <div id="craftMatrix" hidden>
              <div class="craft-head">
                <h2>不止拆解笔记，还有提示词库与 AI 作品展</h2>
                <p>Panda AI 把日常沉淀的好用提示词、多模型编程作品对比和官网设计令牌分别整理成独立子站，免费开放访问。</p>
              </div>

              <div class="bento-3">
                <a class="eco-pastel eco-p1" href="${PROMPTS_URL}" target="_blank" rel="noopener noreferrer">
                  <h3><span>Panda 提示词库</span><span class="micro-badge badge-pink">HOT</span></h3>
                  <p>日常实测整理的结构化提示词库与工程化模板，支持一键复制复用，直接用在写作、产品与开发场景。</p>
                  <img src="/brand/art/bento-prompts-showcase.webp" alt="Panda 提示词库" loading="lazy" />
                  <div style="font-size:12px;font-weight:700;margin-top:auto">前往 prompts.pandaai.me →</div>
                </a>

                <a class="eco-pastel eco-p2" href="${SHOWCASE_URL}" target="_blank" rel="noopener noreferrer">
                  <h3><span>AI Coding 作品展</span><span class="micro-badge badge-acid">ARENA</span></h3>
                  <p>原主站完整迁移至此：前沿 AI 编程单文件交互作品展、Model Arena 横向对比与 Prompt Vault。</p>
                  <img src="/brand/art/agent-panda-companion.webp" alt="AI Coding 作品展" loading="lazy" />
                  <div style="font-size:12px;font-weight:700;margin-top:auto">前往 showcase.pandaai.me →</div>
                </a>

                <a class="eco-pastel eco-p3" href="${STYLES_URL}" target="_blank" rel="noopener noreferrer">
                  <h3><span>设计令牌 &amp; 视觉评测</span></h3>
                  <p>涵盖 styles.pandaai.me 官网设计基因库与 images.pandaai.me 主流视觉生图模型横评对比。</p>
                  <img src="/brand/art/stage-agent-preview.webp" alt="设计令牌与视觉评测" loading="lazy" />
                  <div style="font-size:12px;font-weight:700;margin-top:auto">前往 styles.pandaai.me →</div>
                </a>
              </div>
            </div>

            <!-- Bottom Dark Promo Bar inside Lime Bento (High-CTR Traffic to Prompts & Showcase) -->
            <div class="craft-dark-bar">
              <div class="craft-dark-l">
                <span class="craft-dark-ico" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </span>
                <div>
                  <div style="font-size:14.5px;font-weight:650">也在找好用的提示词和前沿 AI 编程案例？</div>
                  <div style="font-size:12px;color:rgba(255,255,255,0.52)">Panda AI 提示词库与 AI Coding 作品展（原主站）已全部免费开放</div>
                </div>
              </div>
              <div class="craft-dark-btns">
                <a class="craft-dark-btn is-acid" href="${PROMPTS_URL}" target="_blank" rel="noopener noreferrer">逛逛提示词库 ↗</a>
                <a class="craft-dark-btn" href="${SHOWCASE_URL}" target="_blank" rel="noopener noreferrer">进入 AI 作品展 ↗</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. WARM SUNSET STATS + 3D PANDA VISUAL SHOWCASE STRIP -->
    <section class="stats-section">
      <div class="shell">
        <h2 class="stats-title">持续更新的开源产品学习库</h2>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-num stat-1" data-count="${reports.length}" data-suffix="+">${reports.length}+</div>
            <div class="stat-label">公开拆解学习笔记</div>
          </div>
          <div class="stat-item">
            <div class="stat-num stat-2" data-count="${totalStarsW}" data-suffix="万+">${totalStarsW}万+</div>
            <div class="stat-label">参考开源项目累计星标</div>
          </div>
          <div class="stat-item">
            <div class="stat-num stat-3" data-count="7" data-suffix="大">7大</div>
            <div class="stat-label">覆盖核心 AI 产品赛道</div>
          </div>
        </div>
      </div>
    </section>

    <section class="strip-section">
      <div class="shell strip-head">
        <h2>从代表性项目开始逛</h2>
        <a class="btn-acid" style="margin-top:20px;height:44px;padding:0 24px;border-radius:999px;font-size:14px" href="#discover">
          <span>直达全部 ${reports.length} 份目录</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </a>
      </div>

      <div class="strip-track-wrap">
        <div class="strip-track">
          ${[...SHOWCASE_CARDS, ...SHOWCASE_CARDS]
            .map(
              (c) => `
            <a class="visual-card" href="/reports/${esc(c.slug)}.html">
              <img src="${esc(c.img)}" alt="${esc(c.name)}" loading="lazy" />
              <div class="visual-card-sheen" aria-hidden="true"></div>
              <div class="visual-card-top">
                <span class="vc-pill">${esc(c.track)}</span>
                <span class="vc-star">${esc(c.stars)}</span>
              </div>
              <div class="visual-card-bot">
                <div class="vc-name">${esc(c.name)}</div>
                <div class="vc-line">${esc(c.line)}</div>
              </div>
            </a>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- 6. CLEAN DE-AI-IFIED 48-REPORT DIRECTORY -->
    <section class="discover-section" id="discover">
      <div class="shell">
        <div class="discover-head">
          <div>
            <h2>全部 ${reports.length} 份开源产品笔记</h2>
            <p>按赛道筛选或直接搜索关键词；每篇均附原仓库链接，方便对照源码深入学习。</p>
          </div>
          <div id="resultCount" style="font-size:12.5px;color:rgba(255,255,255,0.42);font-family:var(--font-mono)">显示 18 / ${reports.length} 份</div>
        </div>

        <div class="sticky-filter">
          <div class="cat-bar" role="tablist" aria-label="按品类筛选">
            ${CATEGORIES.map(
              (c) =>
                `<button type="button" class="cat-pill${c.key === 'all' ? ' active' : ''}" data-cat="${c.key}">${esc(c.label)}<span class="cnt">${
                  c.key === 'all' ? reports.length : catCounts[c.key] || 0
                }</span></button>`
            ).join('')}
          </div>
          <div class="filter-tools">
            <label class="dark-search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input id="discoverSearch" type="search" placeholder="筛选 ${reports.length} 份笔记…" aria-label="筛选笔记" />
            </label>
            <select id="discoverSort" class="dark-select" aria-label="排序方式">
              <option value="stars">按快照热度</option>
              <option value="date">按整理日期</option>
              <option value="name">按名称 A–Z</option>
            </select>
          </div>
        </div>

        <div class="dir-grid" id="noteGrid">
          ${renderCards(reports)}
        </div>
        <div class="empty-state" id="emptyState">
          没有匹配当前关键词的笔记。可以清空筛选，或用开源 Skill 拆解你关注的新项目。
        </div>
        <div class="load-more-wrap" id="loadMoreWrap">
          <button type="button" class="btn-load-more" id="loadMoreBtn">
            <span>展开全部 ${reports.length} 份拆解笔记</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
      </div>
    </section>

    <!-- 7A. MESHY-STYLE GIANT LUMINOUS AURORA CTA -->
    <section class="cta-section">
      <div class="cta-aurora" aria-hidden="true"></div>
      <div class="dot-matrix-dark" aria-hidden="true"></div>
      <div class="shell cta-inner">
        <div class="cta-panda-badge">
          <img src="/brand/art/agent-panda-companion.webp" alt="Panda AI 开源伙伴" width="184" height="184" loading="lazy" />
        </div>
        <h2 class="cta-h2">和熊猫一起，看懂好产品</h2>
        <p class="cta-p">
          这是一个帮产品经理和独立开发者少走弯路的小工具与笔记库。完全开源免费，如果对你有帮助，欢迎去 GitHub 点颗星或一起补充更多优秀项目。
        </p>
        <div class="cta-btns">
          <a class="btn-cta-acid" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">
            <span>前往 GitHub 开源仓库</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </a>
          <a class="btn-cta-ghost" href="${PROMPTS_URL}" target="_blank" rel="noopener noreferrer">
            <span>顺便逛逛提示词库 ↗</span>
          </a>
        </div>
      </div>
    </section>
  </main>

  <!-- 7B. MESHY SIGNATURE FULL-BLEED CURVED BAMBOO-LIME FOOTER -->
  <footer class="lime-footer">
    <div class="lf-orb-1" aria-hidden="true"></div>
    <div class="lf-orb-2" aria-hidden="true"></div>
    <div class="dot-matrix" aria-hidden="true"></div>
    <div class="shell lf-inner">
      <div class="lf-grid">
        <div>
          <div class="lf-brand">
            <img src="/brand/panda-keycap-icon.png" alt="Panda AI" width="30" height="30" />
            <span>Panda AI</span>
          </div>
          <p class="lf-bio">
            分享面向产品经理的开源 AI 项目学习笔记、可复用 Skill 与效率工具。希望能帮到同样热爱做产品的朋友。
          </p>
        </div>

        <div>
          <div class="lf-col-title">精选拆解</div>
          <div class="lf-links">
            <a href="/reports/claude-code.html">Claude Code</a>
            <a href="/reports/openclaw.html">OpenClaw</a>
            <a href="/reports/opencode.html">OpenCode</a>
            <a href="/reports/t3code.html">T3 Code</a>
            <a href="/reports/opencut.html">OpenCut</a>
            <a href="/reports/penpot.html">Penpot</a>
          </div>
        </div>

        <div>
          <div class="lf-col-title">Panda AI 矩阵</div>
          <div class="lf-links">
            <a href="${PROMPTS_URL}" target="_blank" rel="noopener noreferrer">Panda 提示词库 (prompts)</a>
            <a href="${SHOWCASE_URL}" target="_blank" rel="noopener noreferrer">AI Coding 作品展 (showcase)</a>
            <a href="${STYLES_URL}" target="_blank" rel="noopener noreferrer">设计风格令牌库 (styles)</a>
            <a href="${IMAGES_URL}" target="_blank" rel="noopener noreferrer">AI 视觉评测库 (images)</a>
          </div>
        </div>

        <div>
          <div class="lf-col-title">开源与共建</div>
          <div class="lf-links">
            <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub 仓库（默认中文）</a>
            <a href="${GITHUB_REPO}/blob/main/README_EN.md" target="_blank" rel="noopener noreferrer">English README</a>
            <a href="${GITHUB_REPO}/blob/main/skills/pm-repo-teardown/SKILL.md" target="_blank" rel="noopener noreferrer">pm-repo-teardown Skill</a>
            <a href="${GITHUB_REPO}/issues" target="_blank" rel="noopener noreferrer">勘误与下架反馈 Issue</a>
          </div>
        </div>
      </div>

      <div class="lf-notice">
        <strong>致谢与内容声明：</strong>本站分享的 ${reports.length} 份笔记均为非商业性质的个人学习研究整理，基于各开源项目分析当日公开信息完成，仅代表个人学习观点。所有项目的名称、商标及原始源码版权均归原开源作者与社区所有；本站不搬运任何第三方源码。如原作者或社区朋友发现事实疏漏或希望调整、移除某条目，请随时提交 <a href="${GITHUB_REPO}/issues" target="_blank" rel="noopener noreferrer">GitHub Issue</a>，我们会第一时间处理。
      </div>

      <div class="lf-bottom">
        <div>© 2026 <strong>Panda AI</strong> (pandaai.me) · <code>open-product-notes</code> · MIT License</div>
        <div class="lf-bottom-links">
          <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="/sitemap.xml">Sitemap</a>
          <a href="/llms.txt">llms.txt</a>
        </div>
      </div>
    </div>
  </footer>

  <script>
    (() => {
      // 1. Header contrast switch on scroll + scroll bar + hero panda parallax
      const header = document.getElementById('siteHeader');
      const hero = document.getElementById('heroScene');
      const scrollBar = document.getElementById('scrollBar');
      const heroPanda = document.getElementById('heroPanda');
      let raf = 0;

      function onScroll() {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const y = window.scrollY || 0;
          const docH = document.documentElement.scrollHeight - window.innerHeight;
          if (docH > 0) scrollBar.style.width = Math.min(100, (y / docH) * 100) + '%';
          header.classList.toggle('is-dark', y > Math.max(220, hero.offsetHeight - 160));
        });
      }
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });

      if (heroPanda && window.matchMedia('(pointer:fine)').matches) {
        hero.addEventListener('mousemove', (e) => {
          const r = hero.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          heroPanda.style.transform = 'translate3d(' + (x * -20).toFixed(1) + 'px,' + (y * -14).toFixed(1) + 'px,0)';
        }, { passive: true });
      }

      // 2. Hero Composer Mode Switch
      const modeBtns = Array.from(document.querySelectorAll('.mode-btn'));
      const modePanels = {
        search: document.getElementById('modeSearch'),
        run: document.getElementById('modeRun'),
        install: document.getElementById('modeInstall'),
      };
      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const m = btn.dataset.mode;
          modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
          Object.entries(modePanels).forEach(([k, el]) => { el.hidden = k !== m; });
        });
      });

      const heroRepoInput = document.getElementById('heroRepoInput');
      const heroRunCmd = document.getElementById('heroRunCmd');
      heroRepoInput.addEventListener('input', () => {
        const v = (heroRepoInput.value || '').trim() || 'owner/repo';
        heroRunCmd.textContent = './scripts/run-codex-teardown.sh ' + v;
      });

      function copyWithFeedback(btn, text, orig) {
        navigator.clipboard.writeText(text).then(() => {
          const span = btn.querySelector('span') || btn;
          span.textContent = '已复制';
          setTimeout(() => { span.textContent = orig; }, 1600);
        }).catch(() => {});
      }

      document.getElementById('heroCopyRun').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, heroRunCmd.textContent, '复制运行命令');
      });
      const installCmdText = 'git clone ${GITHUB_REPO}.git && cp -R open-product-notes/skills/pm-repo-teardown ~/.codex/skills/ && ./open-product-notes/scripts/run-codex-teardown.sh pingdotgg/t3code';
      document.getElementById('heroCopyInstall').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, installCmdText, '复制安装命令');
      });
      document.getElementById('copySkillBtn').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, installCmdText, '复制命令');
      });

      // 3. FeatureTabs Switcher + Spotlight
      const ftStage = document.getElementById('ftStage');
      const ftBtns = Array.from(document.querySelectorAll('.ft-btn'));
      ftStage.addEventListener('mousemove', (e) => {
        const r = ftStage.getBoundingClientRect();
        ftStage.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        ftStage.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      }, { passive: true });
      ftBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const isP = btn.dataset.ft === 'perspective';
          ftBtns.forEach((b) => b.classList.toggle('active', b === btn));
          document.getElementById('ftLeft1').hidden = !isP;
          document.getElementById('ftRight1').hidden = !isP;
          document.getElementById('ftLeft2').hidden = isP;
          document.getElementById('ftRight2').hidden = isP;
        });
      });

      // 4. Craft Bento Tabs (Method vs Panda AI Matrix)
      const craftTabs = Array.from(document.querySelectorAll('.craft-tab'));
      craftTabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          const isM = btn.dataset.craft === 'method';
          craftTabs.forEach((b) => b.classList.toggle('active', b === btn));
          document.getElementById('craftMethod').hidden = !isM;
          document.getElementById('craftMatrix').hidden = isM;
        });
      });

      // 5. Sunset Stats Count-Up Animation
      const statEls = Array.from(document.querySelectorAll('[data-count]'));
      if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            io.unobserve(el);
            const target = Number(el.dataset.count) || 0;
            const suffix = el.dataset.suffix || '';
            const t0 = performance.now();
            const tick = (t) => {
              const p = Math.min(1, (t - t0) / 1100);
              const val = Math.round(target * (1 - Math.pow(1 - p, 3)));
              el.textContent = val + suffix;
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          });
        }, { threshold: 0.4 });
        statEls.forEach((el) => io.observe(el));
      }

      // 6. Clean 48-Report Directory Filter, Search, Sort & Expand
      const grid = document.getElementById('noteGrid');
      const cards = Array.from(grid.querySelectorAll('.dir-card'));
      const catPills = Array.from(document.querySelectorAll('.cat-pill'));
      const heroTabs = Array.from(document.querySelectorAll('.hero-tab'));
      const discoverSearch = document.getElementById('discoverSearch');
      const heroSearchInput = document.getElementById('heroSearchInput');
      const discoverSort = document.getElementById('discoverSort');
      const resultCount = document.getElementById('resultCount');
      const emptyState = document.getElementById('emptyState');
      const loadMoreWrap = document.getElementById('loadMoreWrap');
      const loadMoreBtn = document.getElementById('loadMoreBtn');

      let activeCat = 'all';
      let expanded = false;
      const INITIAL_LIMIT = 18;

      function applyFilter() {
        const q = (discoverSearch.value || '').trim().toLowerCase();
        const sortBy = discoverSort.value;
        const sorted = [...cards].sort((a, b) => {
          if (sortBy === 'date') return b.dataset.date.localeCompare(a.dataset.date) || Number(b.dataset.stars) - Number(a.dataset.stars);
          if (sortBy === 'name') return a.dataset.name.localeCompare(b.dataset.name);
          return Number(b.dataset.stars) - Number(a.dataset.stars);
        });
        const isFiltered = activeCat !== 'all' || q.length > 0;
        let matched = 0;
        let shown = 0;

        for (const card of sorted) {
          const catOk = activeCat === 'all' || card.dataset.cat === activeCat;
          const qOk = !q || card.dataset.search.includes(q);
          if (catOk && qOk) {
            matched++;
            const visible = isFiltered || expanded || matched <= INITIAL_LIMIT;
            card.style.display = visible ? '' : 'none';
            if (visible) shown++;
          } else {
            card.style.display = 'none';
          }
          grid.appendChild(card);
        }

        resultCount.textContent = '显示 ' + shown + ' / ' + matched + ' 份';
        emptyState.style.display = matched === 0 ? 'block' : 'none';
        loadMoreWrap.style.display = !isFiltered && !expanded && matched > INITIAL_LIMIT ? 'flex' : 'none';
      }

      catPills.forEach((p) => {
        p.addEventListener('click', () => {
          activeCat = p.dataset.cat;
          catPills.forEach((x) => x.classList.toggle('active', x === p));
          heroTabs.forEach((x) => x.classList.toggle('active', x.dataset.jumpCat === activeCat));
          applyFilter();
        });
      });

      heroTabs.forEach((t) => {
        t.addEventListener('click', () => {
          activeCat = t.dataset.jumpCat;
          heroTabs.forEach((x) => x.classList.toggle('active', x === t));
          catPills.forEach((x) => x.classList.toggle('active', x.dataset.cat === activeCat));
          applyFilter();
          document.getElementById('discover').scrollIntoView({ behavior: 'smooth' });
        });
      });

      function jumpSearch() {
        discoverSearch.value = heroSearchInput.value;
        applyFilter();
        document.getElementById('discover').scrollIntoView({ behavior: 'smooth' });
      }
      document.getElementById('heroSearchGo').addEventListener('click', jumpSearch);
      heroSearchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') jumpSearch(); });
      discoverSearch.addEventListener('input', () => { heroSearchInput.value = discoverSearch.value; applyFilter(); });
      discoverSort.addEventListener('change', applyFilter);
      loadMoreBtn.addEventListener('click', () => { expanded = true; applyFilter(); });

      applyFilter();
    })();
  </script>
</body>
</html>
`;
}

function render404() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>页面未找到 — Panda AI</title>
  <meta name="robots" content="noindex, follow" />
  <link rel="icon" href="/brand/favicon.ico" />
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#181818;color:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Inter",sans-serif;padding:24px}
    .box{max-width:520px;text-align:center;padding:38px;border-radius:26px;background:#1E1E1E;border:1px solid rgba(255,255,255,.08)}
    h1{margin:0 0 10px;font-size:28px}
    p{margin:0 0 24px;color:#9B9B9B;font-size:14.5px;line-height:1.7}
    .btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
    a{padding:11px 18px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px}
    .p{background:#C6FF4A;color:#0A0A0A}
    .s{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.14)}
  </style>
</head>
<body>
  <div class="box">
    <h1>404 · 页面不存在</h1>
    <p>如果你在找原 pandaai.me 的 AI Coding Showcase 作品展，它已完整迁移至 showcase.pandaai.me；提示词库请访问 prompts.pandaai.me。</p>
    <div class="btns">
      <a class="p" href="/">返回 Panda AI 主站</a>
      <a class="s" href="${SHOWCASE_URL}">前往 AI 作品展</a>
      <a class="s" href="${PROMPTS_URL}">前往提示词库</a>
    </div>
  </div>
</body>
</html>
`;
}

function renderReadmeZh(reports, totalStarsW) {
  const rows = reports
    .map(
      (r, i) =>
        `| ${i + 1} | **${r.name}** | \`${r.repo}\` | ${r.stars} | ${r.category} | ${r.verdict.replace(/\|/g, '｜')} | [在线阅读](${r.canonical}) |`
    )
    .join('\n');

  return `<div align="center">

# \`open-product-notes\` · 开源 AI 产品拆解学习笔记

**一套自用并开源分享的产品经理视角拆解 Skill 与 ${reports.length} 份开源 AI 项目学习笔记，希望能帮产品同学、设计师和独立开发者更轻松看懂 GitHub 热门项目。**

[![在线官网](https://img.shields.io/badge/在线官网-pandaai.me-181818?style=for-the-badge&labelColor=C6FF4A)](https://pandaai.me/)
[![拆解笔记](https://img.shields.io/badge/拆解笔记-${reports.length}%20份-C6FF4A?style=for-the-badge&logoColor=0A0A0A)](https://pandaai.me/#discover)
[![提示词库](https://img.shields.io/badge/提示词库-prompts.pandaai.me-FF6FBF?style=for-the-badge)](${PROMPTS_URL})
[![AI作品展](https://img.shields.io/badge/AI作品展-showcase.pandaai.me-00FFC3?style=for-the-badge)](${SHOWCASE_URL})
[![MIT](https://img.shields.io/badge/License-MIT-262626?style=for-the-badge)](LICENSE)

**简体中文** · [English](README_EN.md) · [在线阅读 (pandaai.me)](https://pandaai.me/) · [安装 Skill](#快速开始) · [致谢与声明](#致谢与内容声明)

</div>

---

## 为什么整理并开源这个仓库？

平时研究 GitHub 上优秀的开源 AI 项目时，作为产品经理经常会遇到两个小困扰：

1. **只看 README 容易偏浅**：能快速了解定位与亮点，但较难看清真实上手路径、默认配置、异常边界与失败恢复机制；
2. **直接读技术向解析门槛偏高**：偏重代码结构与实现细节，需要自己再翻译成用户旅程、交互规格和防呆规则。

所以我们打磨了一套平时自己用来读仓库的 **\`pm-repo-teardown\` Skill**，并把近期学习整理的 **${reports.length} 份公开拆解笔记**（参考项目累计 **${totalStarsW} 万+ Stars**）一并开源分享，在线目录托管在 **[https://pandaai.me/](https://pandaai.me/)**。个人水平有限，疏漏难免，非常欢迎大家提 Issue 勘误或一起完善。

---

## 仓库内容

- **\`skills/pm-repo-teardown/\`**：可复用的 Agent Skill（适配 **Claude Code / OpenAI Codex / Cursor / Antigravity**）
  - 约 **65% 产品体验与机制**：端到端用户旅程、核心功能规格梳理、隐性防呆与 AI 约束边界；
  - 约 **35% 定位与生态观察**：差异化切入点、同类对比与社区公开讨论反馈；
  - 内置 **\`references/pm-diagram-system.md\`**：10 条简洁的产品视角 SVG 配图建议（画服务蓝图与信息流转，不画开发类图）；
  - 输出离线可读的单文件交互 HTML（吸顶目录、全文检索、亮暗模式）。
- **\`scripts/run-codex-teardown.sh\`**：可选的一键单仓 / 批量整理脚本。
- **\`public/reports/\`**：全部 **${reports.length} 份**已完成脱敏的公开产品拆解学习笔记（可在官网直接阅读，也可在本地浏览器打开）。

---

## 已整理的 ${reports.length} 份开源产品学习笔记

所有笔记均可在 **[https://pandaai.me/](https://pandaai.me/)** 按分类筛选、实时搜索并沉浸阅读：

| # | 项目名称 | 原开源仓库 | 快照星标 | 分类 | 核心产品观察 | 在线笔记 |
|:-:|:---|:---|---:|:---|:---|:---:|
${rows}

---

## 快速开始

\`\`\`bash
# 1. 克隆本仓库
git clone ${GITHUB_REPO}.git
cd open-product-notes

# 2. 安装 Skill 到 Codex / Claude Code
mkdir -p ~/.codex/skills ~/.claude/skills
cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown
cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown

# 3. 试跑一个你想学习的公开 GitHub 项目
./scripts/run-codex-teardown.sh pingdotgg/t3code
\`\`\`

也可以直接在 Claude Code / Codex / Cursor 里对助手说：

> 「使用 \`pm-repo-teardown\` 帮我站在产品经理视角学习 \`owner/repo\`，输出一份离线可交互 HTML 笔记。」

---

## Panda AI 姐妹站点

- **开源产品拆解主站**：[https://pandaai.me](https://pandaai.me/)
- **Panda 提示词库**：[https://prompts.pandaai.me](${PROMPTS_URL})
- **AI Coding 作品展 & Model Arena**：[https://showcase.pandaai.me](${SHOWCASE_URL})
- **设计风格令牌库**：[https://styles.pandaai.me](${STYLES_URL})
- **AI 视觉模型评测库**：[https://images.pandaai.me](${IMAGES_URL})

---

## 致谢与内容声明

- **学习交流性质**：本仓库全部拆解笔记均为非商业性质的个人学习与研究整理，基于各项目在快照日期的公开文档、发版说明与社区公开讨论完成，仅代表个人学习观点，不代表原项目官方立场。
- **尊重原作者权益**：所有被分析项目的名称、商标、图标及原始代码版权均归各自作者与开源社区所有；本仓库不搬运任何第三方项目源码，且每篇笔记均清晰标注并直链原 GitHub 仓库。
- **时效性提示**：星标数、版本号与功能细节均为分析当日快照，随上游项目迭代可能发生变化，请以原仓库最新信息为准。
- **勘误与下架通道**：如果原作者或社区朋友发现任何不准确之处，或不希望项目出现在本笔记库中，请随时提交 [Issue](${GITHUB_REPO}/issues)，我们会在看到后第一时间更正或移除。

---

## 开源协议

本仓库中的 Skill 规范、辅助脚本与原创学习笔记基于 [MIT License](LICENSE) 开源共享。
`;
}

function renderReadmeEn(reports, totalStarsW) {
  const rows = reports
    .map(
      (r, i) =>
        `| ${i + 1} | **${r.name}** | \`${r.repo}\` | ${r.stars} | ${r.category_en} | [Read Note (ZH)](${r.canonical}) |`
    )
    .join('\n');

  return `<div align="center">

# \`open-product-notes\`

**An open-source Agent Skill (\`pm-repo-teardown\`) & ${reports.length} product learning notes helping PMs, designers, and indie builders read GitHub AI repos in plain product language.**

[![Live Hub](https://img.shields.io/badge/Live%20Hub-pandaai.me-181818?style=for-the-badge)](https://pandaai.me/)
[![Notes](https://img.shields.io/badge/Learning%20Notes-${reports.length}%20Repos-C6FF4A?style=for-the-badge)](https://pandaai.me/#discover)
[![Prompts](https://img.shields.io/badge/Prompt%20Hub-prompts.pandaai.me-FF6FBF?style=for-the-badge)](${PROMPTS_URL})
[![Showcase](https://img.shields.io/badge/AI%20Showcase-showcase.pandaai.me-00FFC3?style=for-the-badge)](${SHOWCASE_URL})
[![MIT](https://img.shields.io/badge/License-MIT-262626?style=for-the-badge)](LICENSE)

[简体中文 (Default README)](README.md) · **English** · [Browse Online (pandaai.me)](https://pandaai.me/) · [Quickstart](#quickstart)

</div>

---

## About This Project

When Product Managers and indie builders study popular open-source AI repositories on GitHub, READMEs often skip UX edge cases while developer code reviews take extra effort to translate into product specs.

We built **\`pm-repo-teardown\`** for our own product research and open-sourced it together with **${reports.length} Chinese product learning notes** (covering **${totalStarsW}0k+ snapshot GitHub Stars**) at **[pandaai.me](https://pandaai.me/)**, hoping it helps the community learn from great open-source projects faster.

---

## Quickstart

\`\`\`bash
git clone ${GITHUB_REPO}.git
cd open-product-notes

mkdir -p ~/.codex/skills ~/.claude/skills
cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown
cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown

./scripts/run-codex-teardown.sh pingdotgg/t3code
\`\`\`

---

## Published Learning Notes (${reports.length})

| # | Project | Original Repo | Snapshot Stars | Category | Note |
|:-:|:---|:---|---:|:---|:---:|
${rows}

---

## Attribution & Content Notice

All teardown notes in this repository are independent, non-commercial study notes compiled from publicly available repository docs, releases, and discussions. All project names, trademarks, and source code belong solely to their respective open-source authors and communities. If any maintainer spots an inaccuracy or prefers a project not be listed, please open an [Issue](${GITHUB_REPO}/issues) and we will update or remove it promptly.

Released under the [MIT License](LICENSE).
`;
}

function renderSitemap(reports) {
  const today = '2026-12-02';
  const rows = [
    `  <url><loc>${SITE_ORIGIN}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
    ...reports.map(
      (r) =>
        `  <url><loc>${esc(r.canonical)}</loc><lastmod>${esc(r.date)}</lastmod><changefreq>monthly</changefreq><priority>0.85</priority></url>`
    ),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}

function renderRobots() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}

function renderLlms(reports, totalStarsW) {
  return `# Panda AI — Open Product Notes

> Open-source Agent Skill (\`pm-repo-teardown\`) and ${reports.length} independent product learning notes (${totalStarsW}0k+ snapshot GitHub Stars) helping PMs and indie builders learn from public GitHub AI projects.

## Main Links
- Official Hub: ${SITE_ORIGIN}/
- Open-Source GitHub Repository (Chinese default README): ${GITHUB_REPO}
- Prompt Hub: ${PROMPTS_URL}
- AI Coding Showcase & Model Arena: ${SHOWCASE_URL}

## Product Learning Notes (${reports.length})
${reports.map((r) => `- [${r.name} (${r.repo}, ${r.stars} Stars) — ${r.headline}](${r.canonical}): ${r.verdict}`).join('\n')}
`;
}

async function main() {
  const catalog = JSON.parse(await readFile(join(PUBLIC_DIR, 'reports/catalog.json'), 'utf8'));
  const totalStars = catalog.reports.reduce((a, r) => a + (r.stars_num || 0), 0);
  const totalStarsW = Math.round(totalStars / 10000);

  await Promise.all([
    writeFile(join(PUBLIC_DIR, 'index.html'), renderIndex(catalog), 'utf8'),
    writeFile(join(PUBLIC_DIR, '404.html'), render404(), 'utf8'),
    writeFile(join(PUBLIC_DIR, 'sitemap.xml'), renderSitemap(catalog.reports), 'utf8'),
    writeFile(join(PUBLIC_DIR, 'robots.txt'), renderRobots(), 'utf8'),
    writeFile(join(PUBLIC_DIR, 'llms.txt'), renderLlms(catalog.reports, totalStarsW), 'utf8'),
    writeFile(join(ROOT, 'README.md'), renderReadmeZh(catalog.reports, totalStarsW), 'utf8'),
    writeFile(join(ROOT, 'README_EN.md'), renderReadmeEn(catalog.reports, totalStarsW), 'utf8'),
    rm(join(ROOT, 'README_ZH.md'), { force: true }),
  ]);

  console.log(`Built full Meshy-faithful pandaai.me hub for ${catalog.reports.length} reports (${totalStarsW}万+ Stars).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
