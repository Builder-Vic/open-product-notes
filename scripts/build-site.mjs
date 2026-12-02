#!/usr/bin/env node
/**
 * Builds pandaai.me Meshy-inspired Panda AI Hub, SEO assets, and bilingual GitHub READMEs
 * directly from public/reports/catalog.json:
 * - public/index.html      (Meshy bamboo-lime Hero -> Obsidian dark Discover stage)
 * - public/404.html
 * - public/sitemap.xml
 * - public/robots.txt
 * - public/llms.txt
 * - README.md              (Chinese default, with English toggle)
 * - README_EN.md           (English optional)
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

const CAT_DOT = {
  coding: '#C6FF4A',
  infra: '#00FFC3',
  media: '#AF89F8',
  design: '#FF7CC2',
  writing: '#FBBF24',
  growth: '#38BDF8',
  research: '#FB923C',
};

function renderCards(reports) {
  return reports
    .map((r, i) => {
      const dot = CAT_DOT[r.tag_key] || '#C6FF4A';
      const isMega = r.stars_num >= 80000;
      const searchBlob = `${r.name} ${r.repo} ${r.category} ${r.category_en} ${r.headline} ${r.summary} ${r.verdict} ${r.highlights.join(' ')}`.toLowerCase();
      return `
      <article class="note-card hover-lift" data-cat="${esc(r.tag_key)}" data-stars="${r.stars_num}" data-date="${esc(r.date)}" data-name="${esc(r.name.toLowerCase())}" data-idx="${i}" data-search="${esc(searchBlob)}">
        <div class="note-top">
          <div class="note-meta">
            <span class="cat-dot" style="background:${dot}" aria-hidden="true"></span>
            <span class="cat-label">${esc(r.category)}</span>
            <span class="repo-tag">${esc(r.repo)}</span>
          </div>
          <span class="star-badge${isMega ? ' star-mega' : ''}" title="快照期 GitHub Stars">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"/></svg>
            ${esc(r.stars)}
          </span>
        </div>

        <h3 class="note-title">
          <a href="${esc(r.url)}">${esc(r.name)} · ${esc(r.headline)}</a>
        </h3>

        <p class="note-verdict">
          <span class="verdict-dot" style="background:${dot}" aria-hidden="true"></span>
          <span>${esc(r.verdict)}</span>
        </p>

        <ul class="note-tags" aria-label="核心机制">
          ${r.highlights.slice(0, 3).map((h) => `<li>${esc(h)}</li>`).join('')}
        </ul>

        <div class="note-foot">
          <a class="note-read" href="${esc(r.url)}">
            <span>阅读笔记</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </a>
          <div class="note-foot-r">
            <a href="${esc(r.github_url)}" target="_blank" rel="noopener noreferrer">原仓库</a>
            <span aria-hidden="true">·</span>
            <time datetime="${esc(r.date)}">${esc(r.date.slice(5))}</time>
          </div>
        </div>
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
      --raised: #262626;
      --line: rgba(255, 255, 255, 0.08);
      --line-strong: rgba(255, 255, 255, 0.16);
      --ink: #0A0A0A;
      --body: #DEDEDE;
      --muted: #9B9B9B;
      --acid: #C6FF4A;
      --acid-soft: #D7FF82;
      --acid-deep: #B4F03A;
      --mint: #00FFC3;
      --violet: #AF89F8;
      --pink: #FF6FBF;
      --shell: 1240px;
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

    /* Motion Primitives (Meshy DNA) */
    @keyframes driftA {
      0%, 100% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
      50% { transform: translate3d(3.5%, -4%, 0) scale(1.08) rotate(5deg); }
    }
    @keyframes driftB {
      0%, 100% { transform: translate3d(0, 0, 0) scale(1.04) rotate(0deg); }
      50% { transform: translate3d(-4%, 3%, 0) scale(0.96) rotate(-6deg); }
    }
    @keyframes floaty {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-13px) rotate(-1.4deg); }
    }
    @keyframes floatSoft {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    @keyframes marquee {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    @keyframes sheenSweep {
      0% { transform: translateX(-160%) skewX(-18deg); opacity: 0; }
      35% { opacity: 0.6; }
      100% { transform: translateX(300%) skewX(-18deg); opacity: 0; }
    }
    @keyframes ping {
      75%, 100% { transform: scale(2.1); opacity: 0; }
    }
    @keyframes riseIn {
      from { opacity: 0.92; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .anim-rise { animation: riseIn 0.35s var(--ease) both; }
    .hover-lift { transition: transform 0.42s var(--ease), box-shadow 0.42s ease, border-color 0.35s ease; }
    .hover-lift:hover { transform: translateY(-4px); }

    /* Gradient hairline border */
    .grad-border { position: relative; }
    .grad-border::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 1px;
      background: linear-gradient(140deg, rgba(255,255,255,0.58), rgba(198,255,74,0.38) 32%, rgba(255,255,255,0.06) 60%, rgba(0,255,195,0.28) 100%);
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      pointer-events: none;
    }

    /* Sticky Scroll Progress */
    .scroll-bar {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 90;
      height: 2px;
      width: 0%;
      background: linear-gradient(90deg, var(--acid), var(--mint));
      pointer-events: none;
    }

    /* Header (Meshy SiteHeader DNA + Prompts & Showcase traffic links) */
    .site-header {
      position: fixed;
      inset: 0 0 auto 0;
      z-index: 60;
      transition: background 0.3s ease, border-color 0.3s ease, color 0.3s ease;
      color: var(--ink);
    }
    .site-header.is-dark {
      background: rgba(20, 20, 20, 0.84);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.07);
      color: #ffffff;
    }
    .header-inner {
      width: min(100% - 32px, 1360px);
      margin: 0 auto;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .header-left { display: flex; align-items: center; gap: 22px; min-width: 0; }
    .brand-link {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      font-weight: 700;
      font-size: 16px;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .brand-link img { width: 28px; height: 28px; border-radius: 8px; display: block; }
    .brand-tag {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(10, 10, 10, 0.08);
      color: rgba(10, 10, 10, 0.72);
    }
    .site-header.is-dark .brand-tag {
      background: rgba(198, 255, 74, 0.14);
      color: var(--acid);
    }

    .nav-main { display: flex; align-items: center; gap: 4px; }
    .nav-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 36px;
      padding: 0 12px;
      border-radius: 999px;
      font-size: 13.5px;
      font-weight: 500;
      color: rgba(10, 10, 10, 0.72);
      transition: background 0.2s, color 0.2s;
      white-space: nowrap;
    }
    .nav-item:hover { background: rgba(10, 10, 10, 0.07); color: var(--ink); }
    .site-header.is-dark .nav-item { color: rgba(255, 255, 255, 0.76); }
    .site-header.is-dark .nav-item:hover { background: rgba(255, 255, 255, 0.09); color: #ffffff; }

    /* Highlighted Promo Nav Pills for Prompts & Showcase */
    .nav-promo {
      background: rgba(255, 255, 255, 0.56);
      border: 1px solid rgba(10, 10, 10, 0.10);
      color: var(--ink) !important;
      font-weight: 600;
      box-shadow: 0 1px 0 rgba(255,255,255,0.7) inset;
    }
    .nav-promo:hover { background: rgba(255, 255, 255, 0.88) !important; }
    .site-header.is-dark .nav-promo {
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(255, 255, 255, 0.12);
      color: #ffffff !important;
      box-shadow: none;
    }
    .site-header.is-dark .nav-promo:hover { background: rgba(255, 255, 255, 0.13) !important; border-color: rgba(198,255,74,0.35); }
    .micro-badge {
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 2px 5px;
      border-radius: 5px;
      line-height: 1;
      text-transform: uppercase;
    }
    .badge-pink { background: var(--pink); color: #0A0A0A; }
    .badge-acid { background: var(--acid); color: #0A0A0A; }

    .header-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .btn-header-sub {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 36px;
      padding: 0 13px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 500;
      border: 1px solid rgba(10, 10, 10, 0.16);
      background: rgba(255, 255, 255, 0.42);
      color: var(--ink);
      transition: all 0.2s;
    }
    .btn-header-sub:hover { background: rgba(255, 255, 255, 0.78); }
    .site-header.is-dark .btn-header-sub {
      border-color: rgba(255, 255, 255, 0.15);
      background: transparent;
      color: rgba(255, 255, 255, 0.8);
    }
    .site-header.is-dark .btn-header-sub:hover { border-color: rgba(255,255,255,0.32); color: #ffffff; }

    .btn-header-cta {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 36px;
      padding: 0 15px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      background: #0B0B0B;
      color: #ffffff;
      transition: all 0.2s;
      white-space: nowrap;
    }
    .btn-header-cta:hover { background: #000000; transform: translateY(-1px); }
    .site-header.is-dark .btn-header-cta { background: var(--acid); color: var(--ink); }
    .site-header.is-dark .btn-header-cta:hover { background: var(--acid-soft); }

    /* HERO — Meshy Luminous Bamboo-Lime Wash + Floating 3D Panda */
    .hero {
      position: relative;
      width: 100%;
      overflow: hidden;
      padding-top: 96px;
      color: var(--ink);
    }
    .hero::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0.32;
      mix-blend-mode: soft-light;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");
    }
    .hero-bg { position: absolute; inset: 0; pointer-events: none; }
    .hero-base {
      position: absolute;
      inset: 0;
      background: linear-gradient(128deg, #EEFFC0 0%, #D8FF86 22%, #CBFF6A 45%, #C0FFB4 70%, #CFFFF0 100%);
    }
    .blob-a {
      position: absolute; left: -12%; top: -18%; width: 62%; height: 68%; border-radius: 50%;
      background: radial-gradient(circle at 40% 40%, #FFFFFF 0%, rgba(255,255,255,0) 62%);
      filter: blur(32px); mix-blend-mode: soft-light; animation: driftA 16s ease-in-out infinite;
    }
    .blob-b {
      position: absolute; right: -14%; top: -6%; width: 58%; height: 72%; border-radius: 50%;
      background: radial-gradient(circle at 50% 50%, #9BFFE1 0%, rgba(155,255,225,0) 64%);
      filter: blur(42px); opacity: 0.85; animation: driftB 21s ease-in-out infinite;
    }
    .blob-c {
      position: absolute; bottom: -22%; left: 26%; width: 58%; height: 62%; border-radius: 50%;
      background: radial-gradient(circle at 50% 50%, #EFFF9E 0%, rgba(239,255,158,0) 66%);
      filter: blur(50px); opacity: 0.9; animation: driftA 24s ease-in-out infinite reverse;
    }
    .hero-beam {
      position: absolute; left: 50%; top: 10%; width: 150%; height: 240px;
      transform: translateX(-50%) rotate(-6deg); opacity: 0.6; filter: blur(38px);
      background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 38%, rgba(255,255,255,0.35) 55%, rgba(255,255,255,0) 78%);
    }
    .hero-vignette {
      position: absolute; inset: 0;
      background: radial-gradient(60% 48% at 50% 46%, rgba(255,255,255,0.72), rgba(255,255,255,0) 72%);
    }

    /* Floating 3D Panda Mascot (Left, Parallax) */
    .hero-panda-wrap {
      position: absolute;
      left: max(-10px, calc(50% - 700px));
      bottom: 92px;
      z-index: 2;
      width: clamp(230px, 23vw, 345px);
      pointer-events: none;
      transition: transform 0.6s var(--ease);
    }
    .hero-panda-glow {
      position: absolute;
      inset: 14%;
      border-radius: 50%;
      background: rgba(143, 204, 42, 0.28);
      filter: blur(55px);
    }
    .hero-panda-img {
      position: relative;
      width: 100%;
      height: auto;
      display: block;
      animation: floaty 7s ease-in-out infinite;
      filter: drop-shadow(0 34px 48px rgba(55, 95, 16, 0.26));
      user-select: none;
    }

    .hero-content {
      position: relative;
      z-index: 10;
      width: min(100% - 32px, 1180px);
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .hero-pill {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 6px 14px;
      border-radius: 999px;
      border: 1px solid rgba(10, 10, 10, 0.10);
      background: rgba(255, 255, 255, 0.58);
      box-shadow: 0 1px 0 rgba(255,255,255,0.7) inset;
      backdrop-filter: blur(12px);
      font-size: 13px;
      font-weight: 500;
      color: var(--ink);
      transition: background 0.2s;
    }
    .hero-pill:hover { background: rgba(255, 255, 255, 0.85); }
    .pulse-dot { position: relative; width: 12px; height: 12px; display: inline-flex; align-items: center; justify-content: center; }
    .pulse-dot::before { content: ""; position: absolute; width: 8px; height: 8px; border-radius: 50%; background: var(--pink); animation: ping 1.8s cubic-bezier(0,0,0.2,1) infinite; opacity: 0.75; }
    .pulse-dot::after { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #D6317C; }

    .hero-h1 {
      margin: 22px 0 0;
      max-width: 840px;
      text-align: center;
      text-wrap: balance;
      font-size: clamp(32px, 4.6vw, 54px);
      font-weight: 700;
      line-height: 1.13;
      letter-spacing: -0.03em;
      background: linear-gradient(112deg, #0A0A0A 0%, #101408 38%, #2B3A10 58%, #0A0A0A 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .hero-sub {
      margin: 14px 0 0;
      max-width: 650px;
      text-align: center;
      text-wrap: balance;
      font-size: 15px;
      line-height: 1.72;
      color: rgba(10, 10, 10, 0.64);
    }

    /* Mode Switcher Pills */
    .mode-switch {
      margin-top: 24px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px;
      border-radius: 999px;
      border: 1px solid rgba(10, 10, 10, 0.10);
      background: rgba(255, 255, 255, 0.38);
      backdrop-filter: blur(12px);
    }
    .mode-btn {
      height: 32px;
      padding: 0 15px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 600;
      color: rgba(10, 10, 10, 0.58);
      transition: all 0.25s var(--ease);
    }
    .mode-btn:hover { color: var(--ink); }
    .mode-btn.active { background: #ffffff; color: var(--ink); box-shadow: 0 2px 8px rgba(0,0,0,0.08); }

    /* Frosted Glass Composer */
    .composer-wrap {
      margin-top: 14px;
      width: 100%;
      max-width: 760px;
    }
    .composer-glass {
      position: relative;
      overflow: hidden;
      border-radius: 24px;
      border: 1px solid rgba(255, 255, 255, 0.72);
      background: rgba(255, 255, 255, 0.62);
      backdrop-filter: blur(22px) saturate(1.15);
      -webkit-backdrop-filter: blur(22px) saturate(1.15);
      box-shadow: 0 22px 64px -30px rgba(45, 85, 10, 0.42), 0 1px 0 rgba(255, 255, 255, 0.92) inset;
      padding: 18px 22px 16px;
      transition: background 0.25s ease, transform 0.25s var(--ease);
    }
    .composer-glass:focus-within { background: rgba(255, 255, 255, 0.82); transform: scale(1.004); }
    .composer-sheen {
      position: absolute; inset: 0; pointer-events: none; overflow: hidden; border-radius: inherit;
    }
    .composer-sheen::after {
      content: "";
      position: absolute; top: -20%; bottom: -20%; width: 32%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent);
      animation: sheenSweep 6.5s ease-in-out infinite;
    }
    .composer-row {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .composer-input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: transparent;
      font-size: 15px;
      color: var(--ink);
      outline: none;
      padding: 6px 0;
    }
    .composer-input::placeholder { color: rgba(10, 10, 10, 0.42); }
    .composer-code {
      position: relative;
      z-index: 1;
      margin: 0;
      padding: 10px 14px;
      border-radius: 14px;
      background: rgba(10, 10, 10, 0.88);
      color: #E7F5D1;
      font-size: 12.5px;
      line-height: 1.65;
      overflow-x: auto;
    }
    .composer-foot {
      position: relative;
      z-index: 1;
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid rgba(10, 10, 10, 0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .quick-tags { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 12px; color: rgba(10, 10, 10, 0.54); }
    .q-chip {
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(10, 10, 10, 0.06);
      color: rgba(10, 10, 10, 0.78);
      font-size: 12px;
      font-weight: 500;
      transition: all 0.2s;
    }
    .q-chip:hover { background: rgba(10, 10, 10, 0.14); color: var(--ink); }

    .btn-ink-pill {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      height: 42px;
      padding: 0 12px 0 20px;
      border-radius: 999px;
      background: #101010;
      color: #ffffff;
      font-size: 13.5px;
      font-weight: 600;
      transition: background 0.2s, transform 0.2s;
    }
    .btn-ink-pill:hover { background: #000000; transform: translateY(-1px); }
    .btn-ink-arrow {
      width: 24px; height: 24px; border-radius: 50%;
      background: rgba(255,255,255,0.12);
      display: inline-flex; align-items: center; justify-content: center;
    }

    /* Hero Track Tabs (Meshy bottom hero tabs) */
    .hero-tabs {
      margin-top: 26px;
      display: flex;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
      width: 100%;
    }
    .hero-tab {
      position: relative;
      height: 44px;
      padding: 0 20px;
      border-radius: 14px;
      font-size: 13.5px;
      font-weight: 600;
      background: rgba(10, 10, 10, 0.08);
      color: rgba(10, 10, 10, 0.72);
      transition: all 0.25s var(--ease);
    }
    .hero-tab:hover { background: rgba(10, 10, 10, 0.13); color: var(--ink); }
    .hero-tab.active {
      background: rgba(255, 255, 255, 0.92);
      color: var(--ink);
      box-shadow: 0 10px 24px -12px rgba(0, 0, 0, 0.28);
    }
    .hero-tab.active::after {
      content: "";
      position: absolute;
      bottom: 6px;
      left: 50%;
      transform: translateX(-50%);
      width: 28px;
      height: 2.5px;
      border-radius: 999px;
      background: var(--acid-deep);
    }

    /* Curved Dark Curtain + Marquee Strip (Meshy Signature) */
    .curtain {
      position: relative;
      z-index: 10;
      margin-top: 34px;
      width: 100%;
      overflow: hidden;
      border-radius: 30px 30px 0 0;
      background: #121212;
      padding: 26px 0 22px;
      color: #ffffff;
    }
    .curtain::before {
      content: "";
      position: absolute;
      inset: 0 0 auto 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(198,255,74,0.55), transparent);
    }
    .curtain-glow {
      position: absolute;
      inset: 0 0 auto 0;
      height: 96px;
      pointer-events: none;
      background: radial-gradient(55% 100% at 50% 0%, rgba(198,255,74,0.12), transparent 72%);
    }
    .marquee-mask {
      overflow: hidden;
      -webkit-mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
      mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
    }
    .marquee-track {
      display: flex;
      width: max-content;
      align-items: center;
      gap: 14px;
      padding-right: 14px;
      animation: marquee 42s linear infinite;
    }
    .marquee-mask:hover .marquee-track { animation-play-state: paused; }
    .marquee-item {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 14px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.07);
      font-size: 13px;
      color: rgba(255, 255, 255, 0.84);
      white-space: nowrap;
      transition: border-color 0.2s, background 0.2s;
    }
    .marquee-item:hover { border-color: rgba(198,255,74,0.45); background: rgba(198,255,74,0.08); color: #ffffff; }
    .marquee-star { font-family: var(--font-mono); font-size: 11.5px; color: var(--acid); font-weight: 600; }

    .trust-row {
      margin-top: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 28px;
      flex-wrap: wrap;
      font-size: 12.5px;
      color: rgba(255, 255, 255, 0.56);
    }
    .trust-row strong { color: #ffffff; font-weight: 600; }
    .trust-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--acid); display: inline-block; margin-right: 7px; }

    /* Dark Body Stage */
    .dark-stage {
      position: relative;
      background: var(--page);
      padding-bottom: 72px;
    }
    .dark-top-glow {
      position: absolute;
      inset: 0 0 auto 0;
      height: 520px;
      pointer-events: none;
      background: radial-gradient(50% 60% at 50% 0%, rgba(198,255,74,0.08) 0%, rgba(24,24,24,0) 70%);
    }

    /* Section 1: Meshy FeatureTabs Luminous Stage */
    .feature-section { position: relative; padding: 56px 0 36px; }
    .ft-switcher-wrap { display: flex; justify-content: center; margin-bottom: 22px; }
    .ft-switcher {
      display: inline-flex;
      gap: 6px;
      padding: 4px;
      border-radius: 15px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.06);
    }
    .ft-btn {
      height: 36px;
      padding: 0 20px;
      border-radius: 11px;
      font-size: 13.5px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.48);
      transition: all 0.2s;
    }
    .ft-btn:hover { color: rgba(255, 255, 255, 0.82); }
    .ft-btn.active { background: rgba(255, 255, 255, 0.11); color: #ffffff; box-shadow: 0 1px 0 rgba(255,255,255,0.08) inset; }

    .ft-stage {
      position: relative;
      border-radius: 30px;
      background: #0C110D;
      overflow: hidden;
      min-height: 520px;
      padding: 44px;
      display: grid;
      grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.15fr);
      gap: 36px;
      align-items: center;
    }
    .ft-spot {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(460px circle at var(--mx, 72%) var(--my, 42%), rgba(198,255,74,0.12), transparent 65%),
        radial-gradient(80% 110% at 80% 45%, rgba(0,255,195,0.12) 0%, transparent 58%),
        radial-gradient(65% 85% at 10% 100%, rgba(198,255,74,0.12) 0%, transparent 60%);
    }
    .ft-left { position: relative; z-index: 2; }
    .ft-kicker {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 4px 11px;
      border-radius: 999px;
      border: 1px solid rgba(198, 255, 74, 0.28);
      background: rgba(198, 255, 74, 0.08);
      color: var(--acid);
      font-size: 12px;
      font-weight: 600;
    }
    .ft-title {
      margin: 16px 0 0;
      font-size: clamp(28px, 3.2vw, 42px);
      font-weight: 650;
      line-height: 1.14;
      letter-spacing: -0.025em;
      color: #ffffff;
      text-wrap: balance;
    }
    .ft-desc {
      margin: 18px 0 0;
      max-width: 420px;
      font-size: 14.5px;
      line-height: 1.75;
      color: rgba(255, 255, 255, 0.62);
    }
    .ft-bullets {
      margin: 18px 0 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 9px;
      font-size: 13.5px;
      color: rgba(255, 255, 255, 0.8);
    }
    .ft-bullets li { display: flex; align-items: center; gap: 9px; }
    .btn-acid {
      margin-top: 28px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 48px;
      padding: 0 28px;
      border-radius: 15px;
      background: var(--acid);
      color: var(--ink);
      font-size: 14.5px;
      font-weight: 700;
      transition: background 0.2s, transform 0.2s;
    }
    .btn-acid:hover { background: var(--acid-soft); transform: translateY(-1px); }

    .ft-right { position: relative; z-index: 2; }
    .stage-visual {
      position: relative;
      border-radius: 22px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.10);
      background: #0A0E0B;
      box-shadow: 0 28px 80px -34px rgba(0, 0, 0, 0.85);
    }
    .stage-visual img { width: 100%; height: auto; display: block; object-fit: cover; }
    .stage-float-chip {
      position: absolute;
      left: 16px;
      bottom: 16px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 13px;
      border-radius: 12px;
      background: rgba(12, 17, 13, 0.82);
      border: 1px solid rgba(198, 255, 74, 0.28);
      backdrop-filter: blur(12px);
      font-size: 12px;
      color: #e8f5d2;
    }

    /* Meshy-style Dark Agent Workspace Mockup (Tab 2) */
    .agent-mock {
      border-radius: 22px;
      border: 1px solid rgba(255, 255, 255, 0.10);
      background: #1B1B1B;
      overflow: hidden;
      box-shadow: 0 30px 80px -32px rgba(0, 0, 0, 0.85);
    }
    .agent-mock-bar {
      height: 38px;
      padding: 0 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.07);
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 11.5px;
      color: rgba(255, 255, 255, 0.45);
    }
    .dot-mac { width: 8px; height: 8px; border-radius: 50%; background: rgba(255, 255, 255, 0.18); }
    .agent-mock-body { display: grid; grid-template-columns: 1.05fr 0.95fr; }
    .agent-chat { border-right: 1px solid rgba(255, 255, 255, 0.06); padding: 16px; display: flex; flex-direction: column; gap: 11px; }
    .chat-user {
      align-self: flex-end;
      max-width: 90%;
      padding: 9px 12px;
      border-radius: 14px 14px 4px 14px;
      background: rgba(255, 255, 255, 0.08);
      font-size: 12px;
      color: rgba(255, 255, 255, 0.82);
    }
    .chat-agent-head { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: rgba(255,255,255,0.62); }
    .chat-avatar { width: 20px; height: 20px; border-radius: 50%; background: var(--acid); color: #000; display: grid; place-items: center; font-size: 10px; font-weight: 800; }
    .chat-step {
      padding: 9px 11px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.05);
      font-size: 11.5px;
    }
    .chat-step b { display: block; color: rgba(255, 255, 255, 0.88); font-weight: 600; }
    .chat-step span { color: rgba(255, 255, 255, 0.45); font-size: 11px; }
    .agent-preview { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
    .agent-preview-img { position: relative; border-radius: 13px; overflow: hidden; }
    .agent-preview-img img { width: 100%; height: 210px; object-fit: cover; display: block; }
    .agent-preview-tag {
      position: absolute; left: 9px; top: 9px;
      padding: 3px 8px; border-radius: 6px;
      background: rgba(18, 18, 18, 0.8); color: #fff; font-size: 10px;
    }
    .agent-status {
      display: flex; align-items: center; justify-content: space-between;
      padding: 8px 10px; border-radius: 10px;
      background: rgba(255,255,255,0.045); font-size: 11px; color: rgba(255,255,255,0.6);
    }
    .status-live { display: inline-flex; align-items: center; gap: 6px; color: var(--acid); }
    .status-live::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--acid); }

    /* Section 2: Discover Gallery (48 Reports) */
    .discover-section { padding: 48px 0 32px; }
    .discover-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      margin-bottom: 18px;
    }
    .section-eyebrow {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--acid);
    }
    .section-h2 {
      margin: 6px 0 0;
      font-size: clamp(26px, 3vw, 36px);
      font-weight: 650;
      letter-spacing: -0.025em;
      color: #ffffff;
      line-height: 1.18;
    }
    .section-p { margin: 6px 0 0; font-size: 14px; color: var(--muted); max-width: 680px; }

    .sticky-filter {
      position: sticky;
      top: 64px;
      z-index: 35;
      margin: 0 -16px 22px;
      padding: 12px 16px;
      background: rgba(24, 24, 24, 0.88);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .cat-bar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .cat-pill {
      height: 32px;
      padding: 0 12px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.52);
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      transition: all 0.2s;
    }
    .cat-pill:hover { background: rgba(255, 255, 255, 0.08); color: #ffffff; }
    .cat-pill.active { background: var(--acid); color: var(--ink); border-color: var(--acid); font-weight: 700; }
    .cat-pill .cnt { margin-left: 4px; font-size: 11px; opacity: 0.7; }

    .filter-tools { display: flex; align-items: center; gap: 8px; }
    .dark-search {
      display: flex;
      align-items: center;
      gap: 7px;
      height: 34px;
      padding: 0 11px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .dark-search:focus-within { border-color: rgba(198, 255, 74, 0.45); background: rgba(255, 255, 255, 0.09); }
    .dark-search input {
      width: 185px;
      border: 0;
      background: transparent;
      color: #ffffff;
      font-size: 12.5px;
      outline: none;
    }
    .dark-search input::placeholder { color: rgba(255, 255, 255, 0.35); }
    .dark-select {
      height: 34px;
      padding: 0 10px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.8);
      font-size: 12.5px;
      outline: none;
    }

    /* 3-Column Dark Gallery Grid */
    .note-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .note-card {
      background: #1C1C1C;
      border: 1px solid rgba(255, 255, 255, 0.07);
      border-radius: 22px;
      padding: 18px 18px 15px;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .note-card:hover {
      border-color: rgba(198, 255, 74, 0.28);
      background: #202020;
      box-shadow: 0 24px 60px -30px rgba(0, 0, 0, 0.85);
    }
    .note-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .note-meta { display: flex; align-items: center; gap: 7px; min-width: 0; }
    .cat-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
    .cat-label { font-size: 11.5px; font-weight: 600; color: rgba(255, 255, 255, 0.72); white-space: nowrap; }
    .repo-tag {
      font-family: var(--font-mono);
      font-size: 11px;
      color: rgba(255, 255, 255, 0.36);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .star-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.06);
      color: rgba(255, 255, 255, 0.82);
      font-family: var(--font-mono);
      font-size: 11.5px;
      font-weight: 600;
      flex-shrink: 0;
    }
    .star-badge.star-mega {
      background: rgba(198, 255, 74, 0.14);
      color: var(--acid);
      border: 1px solid rgba(198, 255, 74, 0.28);
    }
    .note-title {
      margin: 0;
      font-size: 16px;
      font-weight: 650;
      line-height: 1.42;
      color: #ffffff;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .note-title a:hover { color: var(--acid); }
    .note-verdict {
      margin: 0;
      padding: 8px 11px;
      border-radius: 11px;
      background: rgba(255, 255, 255, 0.032);
      border: 1px solid rgba(255, 255, 255, 0.05);
      font-size: 12.5px;
      line-height: 1.55;
      color: rgba(255, 255, 255, 0.68);
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }
    .verdict-dot { width: 4px; height: 14px; border-radius: 2px; flex-shrink: 0; margin-top: 3px; opacity: 0.85; }
    .note-tags {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .note-tags li {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.56);
      padding: 3px 8px;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.06);
    }
    .note-foot {
      margin-top: auto;
      padding-top: 11px;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12.5px;
    }
    .note-read {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-weight: 600;
      color: var(--acid);
    }
    .note-read:hover { text-decoration: underline; }
    .note-foot-r { display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: rgba(255, 255, 255, 0.42); }
    .note-foot-r a:hover { color: #ffffff; text-decoration: underline; }

    .load-more-wrap {
      margin-top: 28px;
      display: flex;
      justify-content: center;
    }
    .btn-load-more {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 46px;
      padding: 0 28px;
      border-radius: 999px;
      border: 1px solid rgba(198, 255, 74, 0.38);
      background: rgba(198, 255, 74, 0.08);
      color: var(--acid);
      font-size: 14px;
      font-weight: 650;
      transition: all 0.2s;
    }
    .btn-load-more:hover { background: var(--acid); color: var(--ink); }

    .empty-state {
      display: none;
      text-align: center;
      padding: 54px 20px;
      border-radius: 22px;
      border: 1px dashed rgba(255, 255, 255, 0.14);
      color: var(--muted);
    }

    /* Section 3: Meshy .agent-wash Bright Skill Showcase Banner */
    .skill-section { padding: 48px 0 36px; }
    .agent-banner {
      position: relative;
      overflow: hidden;
      border-radius: 30px;
      padding: 40px;
      color: var(--ink);
      background:
        radial-gradient(60% 55% at 12% 20%, #EAFFB8 0%, rgba(234,255,184,0) 62%),
        radial-gradient(55% 50% at 85% 12%, #D9C9FF 0%, rgba(217,201,255,0) 60%),
        radial-gradient(70% 60% at 70% 85%, #C9FFE0 0%, rgba(201,255,224,0) 62%),
        linear-gradient(160deg, #FFFFFF 0%, #F4FFE4 45%, #EEF7FF 100%);
      display: grid;
      grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.15fr);
      gap: 32px;
      align-items: center;
    }
    .agent-left { display: flex; flex-direction: column; gap: 16px; }
    .agent-top-row { display: flex; align-items: center; gap: 16px; }
    .agent-panda-thumb {
      width: 96px;
      height: 96px;
      border-radius: 24px;
      object-fit: cover;
      border: 1px solid rgba(10, 10, 10, 0.08);
      box-shadow: 0 14px 32px -12px rgba(40, 80, 20, 0.25);
      flex-shrink: 0;
    }
    .agent-banner h2 {
      margin: 0;
      font-size: clamp(24px, 2.7vw, 32px);
      line-height: 1.2;
      font-weight: 700;
      letter-spacing: -0.025em;
    }
    .agent-banner p { margin: 0; font-size: 14.5px; color: rgba(10, 10, 10, 0.66); line-height: 1.72; }
    .agent-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
    .btn-outline-ink {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 42px;
      padding: 0 18px;
      border-radius: 999px;
      border: 1px solid rgba(10, 10, 10, 0.18);
      background: rgba(255, 255, 255, 0.65);
      color: var(--ink);
      font-size: 13.5px;
      font-weight: 600;
    }
    .btn-outline-ink:hover { background: #ffffff; }

    .terminal-card {
      border-radius: 20px;
      background: #101112;
      color: #E8F0E0;
      border: 1px solid rgba(10, 10, 10, 0.14);
      overflow: hidden;
      box-shadow: 0 26px 60px -24px rgba(10, 30, 10, 0.35);
    }
    .terminal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 11px 15px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
    }
    .copy-pill {
      padding: 4px 11px;
      border-radius: 999px;
      background: rgba(198, 255, 74, 0.15);
      color: var(--acid);
      font-size: 11.5px;
      font-weight: 600;
    }
    .copy-pill:hover { background: var(--acid); color: var(--ink); }
    .terminal-card pre {
      margin: 0;
      padding: 16px 18px;
      font-size: 12.5px;
      line-height: 1.72;
      overflow-x: auto;
    }
    .c-dim { color: #6B7280; }

    /* Section 4: Panda AI Ecosystem Promo Cards (Prompts + Showcase featured!) */
    .eco-section { padding: 28px 0 16px; }
    .eco-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }
    .eco-card {
      position: relative;
      padding: 20px;
      border-radius: 22px;
      background: #1C1C1C;
      border: 1px solid rgba(255, 255, 255, 0.07);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .eco-card.eco-featured {
      background: linear-gradient(150deg, rgba(198, 255, 74, 0.10) 0%, #1C1C1C 62%);
      border-color: rgba(198, 255, 74, 0.26);
    }
    .eco-card.eco-featured-mint {
      background: linear-gradient(150deg, rgba(0, 255, 195, 0.10) 0%, #1C1C1C 62%);
      border-color: rgba(0, 255, 195, 0.24);
    }
    .eco-card:hover { border-color: rgba(198, 255, 74, 0.5); }
    .eco-host {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--acid);
    }
    .eco-name { font-size: 16.5px; font-weight: 700; color: #ffffff; margin-top: 2px; }
    .eco-desc { margin: 0; font-size: 13px; color: var(--muted); line-height: 1.55; }

    /* Humble Attribution Notice */
    .notice-box {
      margin-top: 32px;
      padding: 18px 22px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.07);
      font-size: 13px;
      color: rgba(255, 255, 255, 0.58);
      line-height: 1.72;
    }
    .notice-box strong { color: rgba(255, 255, 255, 0.88); }
    .notice-box a { color: var(--acid); text-decoration: underline; }

    /* Footer */
    footer {
      border-top: 1px solid rgba(255, 255, 255, 0.07);
      background: #141414;
      padding: 26px 0 38px;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.48);
    }
    .footer-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .footer-links { display: flex; gap: 18px; flex-wrap: wrap; }
    .footer-links a:hover { color: var(--acid); }

    /* Responsive */
    @media (max-width: 1120px) {
      .hero-panda-wrap { display: none; }
      .note-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .ft-stage { grid-template-columns: 1fr; padding: 30px; min-height: auto; }
      .agent-banner { grid-template-columns: 1fr; padding: 28px; }
      .eco-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 720px) {
      .hide-sm { display: none !important; }
      .header-inner { height: 58px; gap: 8px; }
      .header-left { gap: 10px; }
      .nav-item { padding: 0 9px; font-size: 12px; height: 32px; }
      .btn-header-cta { padding: 0 11px; font-size: 12px; height: 32px; }
      .hero { padding-top: 78px; }
      .hero-h1 { font-size: 28px; }
      .hero-sub { font-size: 13.5px; }
      .composer-glass { padding: 14px 15px; }
      .note-grid { grid-template-columns: 1fr; }
      .agent-mock-body { grid-template-columns: 1fr; }
      .agent-chat { border-right: 0; border-bottom: 1px solid rgba(255,255,255,0.06); }
      .eco-grid { grid-template-columns: 1fr; }
      .sticky-filter { top: 58px; }
      .dark-search input { width: 135px; }
      .agent-top-row { flex-direction: column; align-items: flex-start; }
    }
    @media (prefers-reduced-motion: reduce) {
      .blob-a, .blob-b, .blob-c, .hero-panda-img, .marquee-track, .composer-sheen::after, .pulse-dot::before { animation: none !important; }
    }
  </style>
</head>
<body>
  <div class="scroll-bar" id="scrollBar" aria-hidden="true"></div>

  <!-- Top Header (with direct Prompts & Showcase traffic links!) -->
  <header class="site-header" id="siteHeader">
    <div class="header-inner">
      <div class="header-left">
        <a class="brand-link" href="/">
          <img src="/brand/panda-keycap-icon.png" alt="Panda AI" width="28" height="28" />
          <span>Panda AI</span>
          <span class="brand-tag hide-sm">Open Notes</span>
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

  <!-- MESHY-INSPIRED LUMINOUS BAMBOO-LIME HERO + FLOATING 3D PANDA -->
  <section class="hero" id="heroScene">
    <div class="hero-bg" aria-hidden="true">
      <div class="hero-base"></div>
      <div class="blob-a"></div>
      <div class="blob-b"></div>
      <div class="blob-c"></div>
      <div class="hero-beam"></div>
      <div class="hero-vignette"></div>
    </div>

    <!-- Floating 3D Panda Mascot with Parallax -->
    <div class="hero-panda-wrap" id="heroPanda" aria-hidden="true">
      <div class="hero-panda-glow"></div>
      <img class="hero-panda-img" src="/brand/art/hero-panda.webp" alt="" width="837" height="1032" draggable="false" />
    </div>

    <div class="hero-content">
      <a class="hero-pill anim-rise" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">
        <span class="pulse-dot" aria-hidden="true"></span>
        <span>已开源 ${reports.length} 份 AI 产品拆解学习笔记 · MIT 免费共享</span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
      </a>

      <h1 class="hero-h1 anim-rise" style="animation-delay:30ms">今天想看哪款<span style="white-space:nowrap">开源 AI 产品</span>的拆解？</h1>
      <p class="hero-sub anim-rise" style="animation-delay:110ms">
        帮产品经理和独立开发者更轻松看懂 GitHub 热门项目：用产品语言整理约 <strong>65% 功能旅程与隐性边界 + 35% 定位与增长观察</strong>，附原生 SVG 架构图与开源 Skill。
      </p>

      <!-- Mode Switch -->
      <div class="mode-switch anim-rise" style="animation-delay:150ms" role="tablist" aria-label="快捷入口模式">
        <button type="button" class="mode-btn active" data-mode="search">搜索 ${reports.length} 份笔记</button>
        <button type="button" class="mode-btn" data-mode="run">拆解新仓库</button>
        <button type="button" class="mode-btn" data-mode="install">安装 Skill</button>
      </div>

      <!-- Frosted Glass Interactive Composer -->
      <div class="composer-wrap anim-rise" style="animation-delay:190ms">
        <div class="composer-glass grad-border">
          <div class="composer-sheen" aria-hidden="true"></div>

          <!-- Mode 0: Search -->
          <div id="modeSearch">
            <div class="composer-row">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(10,10,10,0.48)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input id="heroSearchInput" class="composer-input" type="search" placeholder="输入项目名或产品机制，如 Claude Code、画布、记忆、时间线、SEO…" aria-label="搜索开源产品拆解笔记" />
            </div>
            <div class="composer-foot">
              <div class="quick-tags">
                <span>热门拆解：</span>
                ${quickPicks.map((q) => `<a class="q-chip" href="${esc(q.url)}">${esc(q.name)}</a>`).join('')}
              </div>
              <button type="button" class="btn-ink-pill" id="heroSearchGo">
                <span>浏览笔记</span>
                <span class="btn-ink-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span>
              </button>
            </div>
          </div>

          <!-- Mode 1: Teardown New Repo -->
          <div id="modeRun" hidden>
            <div class="composer-row">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(10,10,10,0.5)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
              <input id="heroRepoInput" class="composer-input" type="text" value="pingdotgg/t3code" placeholder="输入任意 GitHub owner/repo，例如 anthropics/claude-code" aria-label="输入 GitHub 仓库名" />
            </div>
            <pre class="composer-code" id="heroRunCmd">./scripts/run-codex-teardown.sh pingdotgg/t3code</pre>
            <div class="composer-foot">
              <div class="quick-tags"><span>配合开源 <code>open-product-notes</code> 仓库一键生成单文件 HTML 笔记</span></div>
              <button type="button" class="btn-ink-pill" id="heroCopyRun">
                <span>复制运行命令</span>
                <span class="btn-ink-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></span>
              </button>
            </div>
          </div>

          <!-- Mode 2: Install Skill -->
          <div id="modeInstall" hidden>
            <pre class="composer-code">git clone ${GITHUB_REPO}.git &amp;&amp; cd open-product-notes
cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown
cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown</pre>
            <div class="composer-foot">
              <div class="quick-tags"><span>兼容 Claude Code · OpenAI Codex · Cursor · Antigravity</span></div>
              <button type="button" class="btn-ink-pill" id="heroCopyInstall">
                <span>复制安装命令</span>
                <span class="btn-ink-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Hero Bottom Quick-Track Tabs -->
      <div class="hero-tabs anim-rise" style="animation-delay:240ms" role="tablist" aria-label="快捷赛道切换">
        <button type="button" class="hero-tab active" data-jump-cat="all">全部 ${reports.length} 份</button>
        <button type="button" class="hero-tab" data-jump-cat="coding">编程 Agent (${catCounts.coding || 0})</button>
        <button type="button" class="hero-tab" data-jump-cat="infra">Agent 基础设施 (${catCounts.infra || 0})</button>
        <button type="button" class="hero-tab" data-jump-cat="media">AI 视频与剪辑 (${catCounts.media || 0})</button>
        <button type="button" class="hero-tab" data-jump-cat="design">AI 设计与画布 (${catCounts.design || 0})</button>
      </div>
    </div>

    <!-- Curved Dark Curtain + Infinite Marquee -->
    <div class="curtain">
      <div class="curtain-glow" aria-hidden="true"></div>
      <div class="marquee-mask">
        <div class="marquee-track">
          ${[...topMarquee, ...topMarquee]
            .map(
              (r) =>
                `<a class="marquee-item" href="${esc(r.url)}"><span>${esc(r.name)}</span><span class="marquee-star"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:-1px;margin-right:3px" aria-hidden="true"><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"/></svg>${esc(r.stars)}</span></a>`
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

  <!-- OBSIDIAN DARK STAGE (Meshy Continuity) -->
  <main class="dark-stage">
    <div class="dark-top-glow" aria-hidden="true"></div>

    <!-- Section 1: Meshy-Style FeatureTabs Luminous Stage -->
    <section class="feature-section">
      <div class="shell">
        <div class="ft-switcher-wrap">
          <div class="ft-switcher" role="tablist" aria-label="产品拆解方式展示">
            <button type="button" class="ft-btn active" data-ft="perspective">65 / 35 产品视角</button>
            <button type="button" class="ft-btn" data-ft="agent">Agent 拆解工作台</button>
          </div>
        </div>

        <div class="ft-stage grad-border" id="ftStage">
          <div class="ft-spot" aria-hidden="true"></div>

          <!-- Tab 1 -->
          <div class="ft-left" id="ftLeft1">
            <span class="ft-kicker">Why Open Product Notes</span>
            <h2 class="ft-title">用产品经理的语言，<br />读懂源码里的体验巧思</h2>
            <p class="ft-desc">
              README 往往只讲亮点，技术解析又偏重实现细节。我们试着把两者的断层补上：从公开源码、配置与社区讨论里，把真正拉开体验差距的设计整理成可参考的笔记。
            </p>
            <ul class="ft-bullets">
              <li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#C6FF4A" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg><span><strong>65% 产品体验</strong>：端到端旅程、反向 PRD、异常防呆与 AI 约束</span></li>
              <li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#C6FF4A" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg><span><strong>35% 定位与增长</strong>：差异化切口、同类对比与社区真实反馈</span></li>
              <li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#C6FF4A" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg><span><strong>原生 SVG 产品图</strong>：服务蓝图与信息流转图，离线单文件可看</span></li>
            </ul>
            <a class="btn-acid" href="#discover">
              <span>浏览全部 ${reports.length} 份笔记</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </a>
          </div>
          <div class="ft-right" id="ftRight1">
            <div class="stage-visual">
              <img src="/brand/art/stage-panda-blueprint.webp" alt="Panda AI 3D 产品蓝图研读场景" width="1400" height="1050" loading="lazy" />
              <div class="stage-float-chip">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C6FF4A" stroke-width="2.2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>
                <span>公开源码与文档 → 产品蓝图 + 隐性防呆规则</span>
              </div>
            </div>
          </div>

          <!-- Tab 2 -->
          <div class="ft-left" id="ftLeft2" hidden>
            <span class="ft-kicker">Reusable Agent Skill · MIT</span>
            <h2 class="ft-title">和 Agent 一起，<br />把任何仓库变成笔记</h2>
            <p class="ft-desc">
              将开源的 <code>pm-repo-teardown</code> Skill 放进 Claude Code、Codex 或 Cursor，给它一个你想研究的 GitHub 公开仓库，它会自动完成调研并生成离线交互 HTML。
            </p>
            <ul class="ft-bullets">
              <li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#00FFC3" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg><span>内置 <code>SKILL.md</code> 产品语言规范与 10 条 SVG 配图准则</span></li>
              <li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#00FFC3" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg><span>支持批量跑仓与跨项目横向对比表生成</span></li>
              <li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#00FFC3" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg><span>欢迎 Fork 改成自己团队的调研模板</span></li>
            </ul>
            <a class="btn-acid" href="#skill">
              <span>查看安装命令</span>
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
                  <div class="chat-user">帮我用产品经理视角拆解 pingdotgg/t3code，输出单文件交互笔记</div>
                  <div class="chat-agent-head"><span class="chat-avatar">P</span><span>Panda Teardown Agent</span></div>
                  <div class="chat-step"><b>① 梳理用户旅程与首次价值</b><span>提炼多 Agent 并行派活与手机审批闭环</span></div>
                  <div class="chat-step"><b>② 还原 7 项反向 PRD 与隐性防呆</b><span>过滤代码术语，保留交互边界与恢复路径</span></div>
                  <div class="chat-step"><b>③ 绘制 4 张产品视角 SVG 图</b><span>正交折线 · 0 阴影 · 离线可搜索 HTML</span></div>
                </div>
                <div class="agent-preview">
                  <div class="agent-preview-img">
                    <img src="/brand/art/stage-agent-preview.webp" alt="Panda Agent 生成产品蓝图预览" width="1200" height="900" loading="lazy" />
                    <span class="agent-preview-tag">单文件 HTML 笔记</span>
                  </div>
                  <div class="agent-status">
                    <span class="status-live">已生成离线报告</span>
                    <span>0 开发黑话</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 2: Meshy Discover Sticky Filter + 48 Reports Gallery -->
    <section class="discover-section" id="discover">
      <div class="shell">
        <div class="discover-head">
          <div>
            <div class="section-eyebrow">Discover · Open Product Notes</div>
            <h2 class="section-h2">开源 AI 产品拆解学习库（${reports.length} 份）</h2>
            <p class="section-p">每篇笔记基于分析当日的公开仓库信息整理，点击即可在线沉浸阅读（支持目录跳转、全文检索与亮暗模式），并附原仓库入口向原作者致谢。</p>
          </div>
          <div id="resultCount" style="font-size:13px;color:var(--muted);font-family:var(--font-mono)">显示 18 / ${reports.length} 份</div>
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
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input id="discoverSearch" type="search" placeholder="筛选 ${reports.length} 份笔记…" aria-label="筛选笔记" />
            </label>
            <select id="discoverSort" class="dark-select" aria-label="排序方式">
              <option value="stars">按快照热度</option>
              <option value="date">按整理日期</option>
              <option value="name">按名称 A–Z</option>
            </select>
          </div>
        </div>

        <div class="note-grid" id="noteGrid">
          ${renderCards(reports)}
        </div>
        <div class="empty-state" id="emptyState">
          暂时没有匹配当前关键词的笔记。可以清空筛选，或用开源 Skill 自己跑一个新仓库。
        </div>
        <div class="load-more-wrap" id="loadMoreWrap">
          <button type="button" class="btn-load-more" id="loadMoreBtn">
            <span>展开全部 ${reports.length} 份拆解笔记</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
      </div>
    </section>

    <!-- Section 3: Meshy .agent-wash Bright Skill Showcase -->
    <section class="skill-section" id="skill">
      <div class="shell">
        <div class="agent-banner">
          <div class="agent-left">
            <div class="agent-top-row">
              <img class="agent-panda-thumb" src="/brand/art/agent-panda-companion.webp" alt="Panda AI 桌面伙伴" width="1000" height="1000" loading="lazy" />
              <div>
                <div style="font-size:12px;font-weight:700;color:#2E5902;letter-spacing:0.06em;text-transform:uppercase;">Open-Source Skill · MIT</div>
                <h2>把整套拆解 Skill 装进你的 AI 助手</h2>
              </div>
            </div>
            <p>
              这原本是自己平时调研开源产品时打磨的小工具，整理分享到 GitHub <strong>open-product-notes</strong> 希望能帮到大家。装进 Claude Code / Codex / Cursor 后，随时可以拆解任何你关注的开源仓库；如果发现疏漏或有更好的模板想法，非常欢迎提 Issue 或 PR。
            </p>
            <div class="agent-actions">
              <a class="btn-ink-pill" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">
                <span>访问 GitHub 仓库</span>
                <span class="btn-ink-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span>
              </a>
              <a class="btn-outline-ink" href="${GITHUB_REPO}/blob/main/skills/pm-repo-teardown/SKILL.md" target="_blank" rel="noopener noreferrer">查看 SKILL.md</a>
            </div>
          </div>

          <div class="terminal-card">
            <div class="terminal-head">
              <span>Quickstart · Codex / Claude Code / Cursor</span>
              <button type="button" class="copy-pill" id="copySkillBtn">复制命令</button>
            </div>
            <pre><span class="c-dim"># 1. 克隆开源仓库（默认中文文档，含 ${reports.length} 份学习笔记与 Skill）</span>
git clone ${GITHUB_REPO}.git
cd open-product-notes

<span class="c-dim"># 2. 安装 pm-repo-teardown Skill 到 Codex / Claude Code</span>
mkdir -p ~/.codex/skills ~/.claude/skills
cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown
cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown

<span class="c-dim"># 3. 试跑一个你想研究的公开 GitHub 项目</span>
./scripts/run-codex-teardown.sh pingdotgg/t3code</pre>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 4: Panda AI Ecosystem (Featuring Prompts & Showcase) -->
    <section class="eco-section">
      <div class="shell">
        <div class="discover-head" style="margin-bottom:18px">
          <div>
            <div class="section-eyebrow">Panda AI Matrix</div>
            <h2 class="section-h2" style="font-size:clamp(22px,2.4vw,28px)">Panda AI 更多开源与效率子站</h2>
          </div>
        </div>

        <div class="eco-grid">
          <a class="eco-card eco-featured hover-lift" href="${PROMPTS_URL}" target="_blank" rel="noopener noreferrer">
            <div class="eco-host"><span>prompts.pandaai.me</span><span class="micro-badge badge-pink">HOT</span></div>
            <div class="eco-name">Panda 提示词库</div>
            <p class="eco-desc">日常实测整理的结构化提示词库与工程化模板，开箱即用。</p>
          </a>
          <a class="eco-card eco-featured-mint hover-lift" href="${SHOWCASE_URL}" target="_blank" rel="noopener noreferrer">
            <div class="eco-host" style="color:var(--mint)"><span>showcase.pandaai.me</span><span class="micro-badge badge-acid">ARENA</span></div>
            <div class="eco-name">AI Coding 作品展</div>
            <p class="eco-desc">原主站迁移至此：前沿 AI 编程单文件作品展、Model Arena 横向对比与 Prompt Vault。</p>
          </a>
          <a class="eco-card hover-lift" href="${STYLES_URL}" target="_blank" rel="noopener noreferrer">
            <div class="eco-host"><span>styles.pandaai.me</span></div>
            <div class="eco-name">设计风格令牌库</div>
            <p class="eco-desc">精选官网设计基因、配色体系与可复用排版参考整理。</p>
          </a>
          <a class="eco-card hover-lift" href="${IMAGES_URL}" target="_blank" rel="noopener noreferrer">
            <div class="eco-host"><span>images.pandaai.me</span></div>
            <div class="eco-name">AI 视觉评测库</div>
            <p class="eco-desc">主流生图模型横评对比与商业视觉出图实践记录。</p>
          </a>
        </div>

        <div class="notice-box">
          <strong>致谢与内容声明：</strong>本站分享的 ${reports.length} 份产品拆解笔记均为非商业性质的个人学习与研究记录，基于各项目分析当日的公开文档、发版说明与社区公开讨论整理，仅代表个人学习理解，不代表原项目官方立场。所有项目的名称、商标及源码版权均归原开源作者与社区所有；本站不搬运任何第三方项目代码，每篇均直链原仓库。如原作者或社区朋友发现疏漏，或希望调整、移除某条目，欢迎随时提交 <a href="${GITHUB_REPO}/issues" target="_blank" rel="noopener noreferrer">GitHub Issue</a>，我们会第一时间处理。
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="shell footer-inner">
      <div>© 2026 <strong style="color:#fff">Panda AI</strong> (pandaai.me) · <code>open-product-notes</code> · MIT License</div>
      <div class="footer-links">
        <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub 开源仓库</a>
        <a href="${PROMPTS_URL}" target="_blank" rel="noopener noreferrer">提示词库</a>
        <a href="${SHOWCASE_URL}" target="_blank" rel="noopener noreferrer">AI 作品展</a>
        <a href="/sitemap.xml">Sitemap</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </div>
  </footer>

  <script>
    (() => {
      // 1. Header dark switch on scroll + scroll progress bar + hero panda parallax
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
          const threshold = Math.max(220, hero.offsetHeight - 160);
          header.classList.toggle('is-dark', y > threshold);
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
      const installCmdText = [
        'git clone ${GITHUB_REPO}.git',
        'cd open-product-notes',
        'mkdir -p ~/.codex/skills ~/.claude/skills',
        'cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown',
        'cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown',
        './scripts/run-codex-teardown.sh pingdotgg/t3code',
      ].join('\\n');
      document.getElementById('heroCopyInstall').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, installCmdText, '复制安装命令');
      });
      document.getElementById('copySkillBtn').addEventListener('click', (e) => {
        copyWithFeedback(e.currentTarget, installCmdText, '复制命令');
      });

      // 3. FeatureTabs Switcher + Pointer Spotlight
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

      // 4. Discover 48-Report Filter, Search, Sort & Expand
      const grid = document.getElementById('noteGrid');
      const cards = Array.from(grid.querySelectorAll('.note-card'));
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
          const ok = catOk && qOk;
          if (ok) {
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

We built **\`pm-repo-teardown\`** for our own product research and open-sourced it together with **${reports.length} Chinese product learning notes** (covering **${totalStarsW}0k+ snapshot GitHub Stars**) at **[pandaai.me](https://pandaai.me/)**, hoping it helps the community learn from great open-source projects faster. Note: the published teardown reports are currently written in Simplified Chinese, while the skill can be prompted to output in English or any language you prefer.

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

Browse & filter all notes online at **[https://pandaai.me/](https://pandaai.me/)**:

| # | Project | Original Repo | Snapshot Stars | Category | Note |
|:-:|:---|:---|---:|:---|:---:|
${rows}

---

## Panda AI Companion Sites

- **Main Hub (Open Product Notes)**: [https://pandaai.me](https://pandaai.me/)
- **Prompt Hub**: [https://prompts.pandaai.me](${PROMPTS_URL})
- **AI Coding Showcase & Model Arena**: [https://showcase.pandaai.me](${SHOWCASE_URL})
- **Design Styles Hub**: [https://styles.pandaai.me](${STYLES_URL})
- **Image Benchmarks Hub**: [https://images.pandaai.me](${IMAGES_URL})

---

## Attribution & Content Notice

All teardown notes in this repository are independent, non-commercial study notes compiled from publicly available repository docs, releases, and discussions. All project names, trademarks, and source code belong solely to their respective open-source authors and communities; no third-party source code is redistributed here. If any maintainer spots an inaccuracy or prefers a project not be listed, please open an [Issue](${GITHUB_REPO}/issues) and we will update or remove it promptly.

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

  console.log(`Built Meshy-style pandaai.me hub + SEO + ZH/EN READMEs for ${catalog.reports.length} reports (${totalStarsW}万+ Stars).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
