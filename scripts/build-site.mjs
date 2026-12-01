#!/usr/bin/env node
/**
 * Builds pandaai.me static hub pages & SEO assets from public/reports/catalog.json:
 * - public/index.html
 * - public/404.html
 * - public/sitemap.xml
 * - public/robots.txt
 * - public/llms.txt
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(new URL('.', import.meta.url)));
const PUBLIC_DIR = join(ROOT, 'public');
const SITE_ORIGIN = 'https://pandaai.me';
const GITHUB_REPO = 'https://github.com/Builder-Vic/open-product-notes';
const SHOWCASE_URL = 'https://showcase.pandaai.me/';

const esc = (v) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CATEGORIES = [
  { key: 'all', label: '全部笔记' },
  { key: 'coding', label: '编程 Agent' },
  { key: 'infra', label: 'Agent 基础设施' },
  { key: 'media', label: 'AI 视觉与视频' },
  { key: 'writing', label: 'AI 内容与写作' },
  { key: 'design', label: 'AI 设计与前端' },
  { key: 'vertical', label: '垂直 AI 工具' },
];

const CAT_ACCENT = {
  coding: '#2563eb',
  infra: '#0f766e',
  media: '#7c3aed',
  writing: '#b45309',
  design: '#be185d',
  vertical: '#0369a1',
};

function renderCards(reports) {
  return reports
    .map((r) => {
      const accent = CAT_ACCENT[r.tag_key] || '#1e3a8a';
      const isMega = r.stars_num >= 50000;
      const searchBlob = `${r.name} ${r.repo} ${r.category} ${r.category_en} ${r.headline} ${r.summary} ${r.verdict} ${r.highlights.join(' ')}`.toLowerCase();
      return `
      <article class="report-card" data-cat="${esc(r.tag_key)}" data-stars="${r.stars_num}" data-date="${esc(r.date)}" data-search="${esc(searchBlob)}" style="--card-accent:${accent}">
        <div class="card-top">
          <div class="card-meta-left">
            <span class="cat-pill">${esc(r.category)}</span>
            <span class="repo-code">${esc(r.repo)}</span>
          </div>
          <span class="star-pill${isMega ? ' star-mega' : ''}" title="快照期 GitHub Stars">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.5Z"/></svg>
            ${esc(r.stars)}
          </span>
        </div>

        <h3 class="card-title">
          <a href="${esc(r.url)}">${esc(r.name)}：${esc(r.headline)}</a>
        </h3>

        <p class="card-verdict">
          <span class="verdict-label">核心观察</span>
          <span>${esc(r.verdict)}</span>
        </p>

        <p class="card-summary">${esc(r.summary)}</p>

        <ul class="highlight-list" aria-label="关键产品机制">
          ${r.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
        </ul>

        <div class="card-foot">
          <a class="btn-read" href="${esc(r.url)}">
            <span>阅读拆解笔记</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </a>
          <div class="card-foot-right">
            <a class="link-subtle" href="${esc(r.github_url)}" target="_blank" rel="noopener noreferrer">访问原仓库</a>
            <span class="dot" aria-hidden="true">·</span>
            <time datetime="${esc(r.date)}">${esc(r.date)}</time>
          </div>
        </div>
      </article>`;
    })
    .join('\n');
}

function buildStructuredData(reports, totalStarsK) {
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
          alternateName: 'Panda AI 开源产品拆解学习笔记',
          description: `An open-source PM learning skill (pm-repo-teardown) and ${reports.length} independent product teardown notes (${totalStarsK}k+ GitHub Stars covered) to help PMs and indie builders understand open-source AI products.`,
          inLanguage: ['zh-CN', 'en'],
          sameAs: [GITHUB_REPO, SHOWCASE_URL],
        },
        {
          '@type': 'CollectionPage',
          url: `${SITE_ORIGIN}/`,
          name: '开源 AI 产品拆解笔记与 pm-repo-teardown Skill | Panda AI',
          description: `整理 ${reports.length} 份开源 AI 项目的产品经理视角学习笔记（约 65% 产品功能与交互边界 + 35% 定位与增长观察），并开源 pm-repo-teardown Skill，希望能帮助大家更轻松地研究优秀开源项目。`,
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
          name: 'pm-repo-teardown',
          description: 'A practical open-source Agent Skill for Claude Code, Codex, and Cursor that helps Product Managers turn GitHub repositories into readable HTML product learning notes with clean SVG diagrams.',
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
  const totalStars = reports.reduce((acc, r) => acc + (r.stars_num || 0), 0);
  const totalStarsK = Math.round(totalStars / 1000);
  const catCounts = reports.reduce((acc, r) => {
    acc[r.tag_key] = (acc[r.tag_key] || 0) + 1;
    return acc;
  }, {});

  const title = 'Panda AI — Open Product Notes · 帮产品经理看懂开源 AI 项目的拆解笔记与 Skill';
  const desc = `一套自用并开源分享的 pm-repo-teardown Skill 与 ${reports.length} 份开源 AI 项目产品拆解笔记（涵盖 ${totalStarsK}k+ GitHub Stars）：用产品经理听得懂的语言整理功能旅程、隐性防呆与增长脉络，希望能帮产品同学和独立开发者少走弯路。`;
  const keywords =
    'pm-repo-teardown, 开源项目产品拆解, AI产品经理, 产品学习笔记, 反向PRD, GitHub开源分析, Codex Skill, Claude Code Skill, T3 Code, Claude Mem, Impeccable, Multica, CLI-Anything, Panda AI';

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

  <script type="application/ld+json">${buildStructuredData(reports, totalStarsK)}</script>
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
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --surface-soft: #f1f5f9;
      --ink: #0f172a;
      --ink-2: #334155;
      --muted: #64748b;
      --line: #e2e8f0;
      --line-strong: #cbd5e1;
      --navy-1: #0b1220;
      --navy-2: #132242;
      --navy-3: #1e3a8a;
      --gold: #fbbf24;
      --gold-ink: #92400e;
      --gold-soft: #fef3c7;
      --accent: #1d4ed8;
      --accent-soft: #eff6ff;
      --radius: 14px;
      --max: 1180px;
      --font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Inter", "Segoe UI", sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
    }

    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; overflow-x: clip; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font-sans);
      font-size: 15px;
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      overflow-x: clip;
    }
    a { color: inherit; text-decoration: none; }
    button { font: inherit; cursor: pointer; }
    code, pre { font-family: var(--font-mono); }

    .container { width: min(100% - 32px, var(--max)); margin: 0 auto; }

    /* Top Nav */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(11, 18, 32, 0.92);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(148, 163, 184, 0.16);
      color: #f8fafc;
    }
    .topbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 62px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }
    .brand img {
      width: 28px;
      height: 28px;
      border-radius: 7px;
      display: block;
    }
    .brand-sub {
      font-size: 12px;
      font-weight: 500;
      color: #94a3b8;
      padding-left: 8px;
      border-left: 1px solid rgba(148, 163, 184, 0.3);
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .nav-links a {
      font-size: 13.5px;
      color: #cbd5e1;
      padding: 6px 10px;
      border-radius: 8px;
      transition: color .15s, background .15s;
    }
    .nav-links a:hover { color: #ffffff; background: rgba(255, 255, 255, 0.08); }
    .nav-divider { width: 1px; height: 16px; background: rgba(148, 163, 184, 0.25); margin: 0 4px; }
    .nav-github {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 7px 13px !important;
      background: #ffffff;
      color: var(--navy-1) !important;
      font-weight: 600;
      border-radius: 999px !important;
    }
    .nav-github:hover { background: #e2e8f0 !important; color: var(--navy-1) !important; }

    /* Hero */
    .hero {
      background:
        radial-gradient(900px 380px at 82% -10%, rgba(59, 130, 246, 0.32), transparent 65%),
        radial-gradient(620px 300px at 14% 105%, rgba(251, 191, 36, 0.14), transparent 60%),
        linear-gradient(145deg, var(--navy-1) 0%, var(--navy-2) 52%, var(--navy-3) 100%);
      color: #f8fafc;
      padding: 56px 0 52px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.16);
    }
    .hero-kicker {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid rgba(251, 191, 36, 0.38);
      background: rgba(251, 191, 36, 0.1);
      color: #fde68a;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.03em;
    }
    .hero-title {
      margin: 18px 0 14px;
      font-size: clamp(28px, 4.1vw, 43px);
      line-height: 1.2;
      font-weight: 800;
      letter-spacing: -0.025em;
      max-width: 920px;
    }
    .hero-title em {
      font-style: normal;
      color: var(--gold);
    }
    .hero-lead {
      margin: 0;
      max-width: 780px;
      font-size: 16px;
      line-height: 1.75;
      color: #cbd5e1;
    }
    .hero-actions {
      margin-top: 26px;
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 11px 20px;
      border-radius: 10px;
      background: var(--gold);
      color: var(--navy-1);
      font-weight: 700;
      font-size: 14.5px;
      transition: transform .15s, background .15s;
    }
    .btn-primary:hover { background: #fcd34d; transform: translateY(-1px); }
    .btn-secondary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 11px 18px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.09);
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.22);
      font-weight: 600;
      font-size: 14.5px;
      transition: background .15s, border-color .15s;
    }
    .btn-secondary:hover { background: rgba(255, 255, 255, 0.16); border-color: rgba(255, 255, 255, 0.36); }
    .btn-ghost-link {
      font-size: 13.5px;
      color: #cbd5e1;
      padding: 8px 10px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .btn-ghost-link:hover { color: #ffffff; text-decoration: underline; }

    .kpi-grid {
      margin-top: 34px;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }
    .kpi-card {
      padding: 16px 18px;
      border-radius: 12px;
      background: rgba(15, 23, 42, 0.56);
      border: 1px solid rgba(148, 163, 184, 0.2);
    }
    .kpi-card.kpi-featured {
      border-color: rgba(251, 191, 36, 0.45);
      background: rgba(251, 191, 36, 0.08);
    }
    .kpi-label { font-size: 12px; color: #94a3b8; letter-spacing: 0.02em; }
    .kpi-val {
      margin-top: 4px;
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #ffffff;
    }
    .kpi-card.kpi-featured .kpi-val { color: var(--gold); }
    .kpi-note { margin-top: 3px; font-size: 12.5px; color: #cbd5e1; }

    /* Sections */
    .section { padding: 52px 0; }
    .section-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      margin-bottom: 22px;
    }
    .section-kicker {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent);
    }
    .section-title {
      margin: 4px 0 0;
      font-size: clamp(22px, 2.6vw, 28px);
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--ink);
    }
    .section-desc {
      margin: 6px 0 0;
      color: var(--muted);
      font-size: 14.5px;
      max-width: 700px;
    }

    /* Filter Toolbar */
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
      padding: 14px 16px;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
    }
    .filter-pills { display: flex; flex-wrap: wrap; gap: 7px; }
    .pill {
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: var(--surface);
      color: var(--ink-2);
      font-size: 13px;
      font-weight: 600;
      transition: all .15s;
    }
    .pill:hover { border-color: var(--line-strong); background: var(--surface-soft); }
    .pill.active { background: var(--navy-1); color: #ffffff; border-color: var(--navy-1); }
    .pill .cnt { margin-left: 4px; font-size: 11.5px; opacity: 0.72; }
    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
      justify-content: flex-end;
      min-width: 240px;
    }
    .search-box { position: relative; flex: 1; max-width: 310px; }
    .search-box svg {
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--muted);
      pointer-events: none;
    }
    .search-box input {
      width: 100%;
      padding: 8px 12px 8px 34px;
      border: 1px solid var(--line);
      border-radius: 9px;
      background: var(--bg);
      color: var(--ink);
      font-size: 13.5px;
      outline: none;
      transition: border-color .15s, background .15s;
    }
    .search-box input:focus { border-color: var(--accent); background: #ffffff; }
    .sort-select {
      padding: 8px 10px;
      border: 1px solid var(--line);
      border-radius: 9px;
      background: var(--surface);
      color: var(--ink-2);
      font-size: 13px;
      font-weight: 500;
    }

    /* Report Grid */
    .report-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }
    .report-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-top: 3px solid var(--card-accent, var(--accent));
      border-radius: var(--radius);
      padding: 20px 22px 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: transform .15s ease, box-shadow .15s ease, border-color .15s ease;
    }
    .report-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
      border-color: var(--line-strong);
      border-top-color: var(--card-accent, var(--accent));
    }
    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .card-meta-left { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .cat-pill {
      font-size: 12px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 6px;
      background: var(--surface-soft);
      color: var(--ink-2);
    }
    .repo-code { font-family: var(--font-mono); font-size: 12px; color: var(--muted); }
    .star-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 700;
      background: #f1f5f9;
      color: var(--ink);
      white-space: nowrap;
    }
    .star-pill.star-mega { background: var(--gold-soft); color: var(--gold-ink); }
    .card-title {
      margin: 0;
      font-size: 18px;
      line-height: 1.38;
      font-weight: 750;
      letter-spacing: -0.015em;
    }
    .card-title a:hover { color: var(--accent); }
    .card-verdict {
      margin: 0;
      padding: 9px 12px;
      border-radius: 9px;
      background: var(--accent-soft);
      border-left: 3px solid var(--card-accent, var(--accent));
      font-size: 13.5px;
      color: var(--ink);
      display: flex;
      gap: 8px;
      align-items: baseline;
    }
    .verdict-label {
      flex-shrink: 0;
      font-size: 11px;
      font-weight: 700;
      color: var(--accent);
      letter-spacing: 0.03em;
    }
    .card-summary { margin: 0; font-size: 13.8px; color: var(--ink-2); line-height: 1.62; }
    .highlight-list { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
    .highlight-list li {
      font-size: 12px;
      color: var(--ink-2);
      padding: 3px 9px;
      border-radius: 6px;
      border: 1px solid var(--line);
      background: var(--bg);
    }
    .card-foot {
      margin-top: auto;
      padding-top: 12px;
      border-top: 1px solid var(--line);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .btn-read {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13.5px;
      font-weight: 700;
      color: var(--accent);
    }
    .btn-read:hover { text-decoration: underline; }
    .card-foot-right { display: flex; align-items: center; gap: 7px; font-size: 12.5px; color: var(--muted); }
    .link-subtle:hover { color: var(--ink); text-decoration: underline; }
    .empty-state {
      display: none;
      text-align: center;
      padding: 44px 20px;
      background: var(--surface);
      border: 1px dashed var(--line-strong);
      border-radius: var(--radius);
      color: var(--muted);
    }

    /* Methodology */
    .method-section {
      background: var(--surface);
      border-top: 1px solid var(--line);
      border-bottom: 1px solid var(--line);
    }
    .method-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
    .method-card {
      padding: 22px;
      border-radius: var(--radius);
      border: 1px solid var(--line);
      background: var(--bg);
    }
    .method-card.featured {
      background: #ffffff;
      border-color: var(--accent);
      box-shadow: 0 8px 24px rgba(29, 78, 216, 0.08);
    }
    .method-tag {
      display: inline-block;
      font-size: 11.5px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
      background: var(--surface-soft);
      color: var(--muted);
      margin-bottom: 10px;
    }
    .method-card.featured .method-tag { background: var(--accent-soft); color: var(--accent); }
    .method-card h3 { margin: 0 0 8px; font-size: 17px; font-weight: 750; }
    .method-card ul { margin: 10px 0 0; padding-left: 18px; color: var(--ink-2); font-size: 13.8px; }
    .method-card li { margin: 6px 0; }

    /* Skill Quickstart */
    .skill-panel {
      background: var(--navy-1);
      color: #f8fafc;
      border-radius: 18px;
      padding: 34px;
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.15fr);
      gap: 28px;
      align-items: center;
      border: 1px solid rgba(148, 163, 184, 0.22);
    }
    .skill-panel h2 { margin: 8px 0 12px; font-size: clamp(22px, 2.5vw, 28px); line-height: 1.28; }
    .skill-panel p { margin: 0 0 18px; color: #cbd5e1; font-size: 14.5px; }
    .skill-points {
      margin: 0 0 22px;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 8px;
      font-size: 13.8px;
      color: #e2e8f0;
    }
    .skill-points li { display: flex; align-items: center; gap: 8px; }
    .code-card {
      background: #020617;
      border: 1px solid rgba(148, 163, 184, 0.24);
      border-radius: 12px;
      overflow: hidden;
    }
    .code-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.16);
      font-size: 12px;
      color: #94a3b8;
    }
    .copy-btn {
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid rgba(148, 163, 184, 0.3);
      background: rgba(255, 255, 255, 0.06);
      color: #f8fafc;
      font-size: 12px;
      font-weight: 600;
    }
    .copy-btn:hover { background: rgba(255, 255, 255, 0.14); }
    .code-card pre {
      margin: 0;
      padding: 16px;
      font-size: 12.8px;
      line-height: 1.7;
      color: #e2e8f0;
      overflow-x: auto;
    }
    .code-comment { color: #64748b; }

    /* Ecosystem Strip */
    .eco-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
    .eco-card {
      padding: 16px 18px;
      border-radius: 12px;
      background: var(--surface);
      border: 1px solid var(--line);
      transition: border-color .15s, transform .15s;
    }
    .eco-card:hover { border-color: var(--accent); transform: translateY(-1px); }
    .eco-host { font-family: var(--font-mono); font-size: 12px; color: var(--accent); font-weight: 600; }
    .eco-name { margin: 5px 0 4px; font-size: 15.5px; font-weight: 750; }
    .eco-desc { margin: 0; font-size: 13px; color: var(--muted); }

    /* Notice & Footer */
    .notice-box {
      margin-top: 24px;
      padding: 16px 20px;
      border-radius: 12px;
      background: var(--surface-soft);
      border: 1px solid var(--line);
      font-size: 13px;
      color: var(--ink-2);
      line-height: 1.7;
    }
    .notice-box strong { color: var(--ink); }
    footer {
      border-top: 1px solid var(--line);
      padding: 26px 0 42px;
      color: var(--muted);
      font-size: 13px;
    }
    .footer-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .footer-links { display: flex; gap: 16px; flex-wrap: wrap; }
    .footer-links a:hover { color: var(--ink); text-decoration: underline; }

    @media (max-width: 960px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .report-grid { grid-template-columns: 1fr; }
      .method-grid { grid-template-columns: 1fr; }
      .skill-panel { grid-template-columns: 1fr; padding: 24px; }
      .eco-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 720px) {
      .brand-sub, .nav-divider, .nav-hide-mobile { display: none !important; }
      .topbar-inner { min-height: 56px; gap: 10px; }
      .nav-links { gap: 4px; flex-wrap: nowrap; }
      .nav-links a { font-size: 12.5px; padding: 5px 8px; white-space: nowrap; }
      .nav-github { padding: 6px 10px !important; }
      .hero { padding: 36px 0 34px; }
      .hero-kicker { font-size: 11px; padding: 4px 10px; max-width: 100%; white-space: normal; }
      .hero-title { font-size: 26px; line-height: 1.24; }
      .hero-lead { font-size: 14.5px; }
      .kpi-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
      .kpi-card { padding: 13px 14px; }
      .kpi-val { font-size: 22px; }
      .eco-grid { grid-template-columns: 1fr; }
      .toolbar-right { width: 100%; min-width: 0; }
      .search-box { max-width: none; }
      .code-card { max-width: 100%; min-width: 0; }
      .skill-panel > * { min-width: 0; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a class="brand" href="/">
        <img src="/brand/panda-keycap-icon.png" alt="Panda AI Logo" width="28" height="28" />
        <span>Panda AI</span>
        <span class="brand-sub">Open Product Notes</span>
      </a>
      <nav class="nav-links" aria-label="主导航">
        <a href="#reports">拆解笔记 (${reports.length})</a>
        <a class="nav-hide-mobile" href="#method">拆解思路</a>
        <a class="nav-hide-mobile" href="#skill">获取 Skill</a>
        <span class="nav-divider" aria-hidden="true"></span>
        <a class="nav-hide-mobile" href="${SHOWCASE_URL}" target="_blank" rel="noopener noreferrer">AI Showcase</a>
        <a class="nav-hide-mobile" href="https://styles.pandaai.me/" target="_blank" rel="noopener noreferrer">Styles</a>
        <a class="nav-hide-mobile" href="https://prompts.pandaai.me/" target="_blank" rel="noopener noreferrer">Prompts</a>
        <a class="nav-github" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>
          <span>GitHub 开源</span>
        </a>
      </nav>
    </div>
  </header>

  <section class="hero">
    <div class="container">
      <div class="hero-kicker">Open-Source Learning Tool · pm-repo-teardown</div>
      <h1 class="hero-title">帮产品经理看懂开源 AI 项目，把优秀设计沉淀成<em style="white-space:nowrap">可参考</em>的学习笔记</h1>
      <p class="hero-lead">
        平时调研 GitHub 热门 AI 项目时，光看 README 很难摸清交互细节，直接啃源码门槛又偏高。我们做了一套自用的 <code>pm-repo-teardown</code> Skill，用产品语言整理约 <strong>65% 功能旅程与隐性边界 + 35% 定位与增长观察</strong>，并把这套工具与已整理的 ${reports.length} 份公开学习笔记分享出来，希望能帮到更多产品同学和独立开发者。
      </p>
      <div class="hero-actions">
        <a class="btn-primary" href="#reports">
          <span>浏览全部 ${reports.length} 份拆解笔记</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </a>
        <a class="btn-secondary" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>
          <span>GitHub 免费获取 Skill</span>
        </a>
        <a class="btn-ghost-link" href="#skill">查看安装步骤（支持 Codex / Claude Code）→</a>
      </div>

      <div class="kpi-grid" aria-label="笔记库概览">
        <div class="kpi-card kpi-featured">
          <div class="kpi-label">已分享拆解笔记</div>
          <div class="kpi-val">${reports.length} 份</div>
          <div class="kpi-note">单文件交互 HTML · 附产品视角 SVG 流程图</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">参考开源项目星标</div>
          <div class="kpi-val">${totalStarsK}k+</div>
          <div class="kpi-note">快照统计 · 覆盖编程 Agent / 视觉视频 / 写作</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">内容侧重结构</div>
          <div class="kpi-val">65 / 35</div>
          <div class="kpi-note">65% 功能交互与防呆 · 35% 定位与增长观察</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">开源共享协议</div>
          <div class="kpi-val">MIT</div>
          <div class="kpi-note">欢迎自由使用、反馈勘误或共同完善</div>
        </div>
      </div>
    </div>
  </section>

  <main>
    <section class="section" id="reports">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-kicker">Open-Source Product Notes · 2026</div>
            <h2 class="section-title">开源 AI 项目产品拆解学习目录</h2>
            <p class="section-desc">以下笔记基于各项目公开文档、代码结构与社区公开讨论整理，仅供产品学习与交流参考；每篇均附原始 GitHub 仓库入口，欢迎支持原作者。</p>
          </div>
          <div id="result-count" style="font-size:13.5px;color:var(--muted);font-weight:600;">显示 ${reports.length} / ${reports.length} 份笔记</div>
        </div>

        <div class="toolbar">
          <div class="filter-pills" role="tablist" aria-label="按品类筛选">
            ${CATEGORIES.map(
              (c) =>
                `<button type="button" class="pill${c.key === 'all' ? ' active' : ''}" data-cat="${c.key}">${esc(c.label)}<span class="cnt">${
                  c.key === 'all' ? reports.length : catCounts[c.key] || 0
                }</span></button>`
            ).join('')}
          </div>
          <div class="toolbar-right">
            <label class="search-box">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input id="search-input" type="search" placeholder="搜索项目、交互机制、如「画布」「记忆」..." aria-label="搜索拆解笔记" />
            </label>
            <select id="sort-select" class="sort-select" aria-label="排序方式">
              <option value="stars">按参考热度</option>
              <option value="date">按整理日期</option>
            </select>
          </div>
        </div>

        <div id="report-grid" class="report-grid">
          ${renderCards(reports)}
        </div>
        <div id="empty-state" class="empty-state">
          暂时没有匹配当前关键词的笔记。你可以清空搜索框，或直接使用开源 Skill 拆解你关注的新项目。
        </div>
      </div>
    </section>

    <section class="section method-section" id="method">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-kicker">How It Helps · 65 / 35 Structure</div>
            <h2 class="section-title">为什么想做一套面向产品视角的拆解工具？</h2>
            <p class="section-desc">不同角色看同一个开源仓库的关注点不同。我们希望补上“看得懂、用得上”这一环，帮产品和设计同学更快吸收优秀开源项目的交互巧思。</p>
          </div>
        </div>

        <div class="method-grid">
          <div class="method-card">
            <span class="method-tag">只读 README</span>
            <h3>上手快，但细节较浅</h3>
            <ul>
              <li>能快速了解项目定位与核心卖点</li>
              <li>较难看到默认配置、异常边界与失败恢复设计</li>
              <li>缺少从第一次打开到拿到结果的完整路径梳理</li>
            </ul>
          </div>
          <div class="method-card">
            <span class="method-tag">研发视角代码分析</span>
            <h3>技术准确，但翻译成本高</h3>
            <ul>
              <li>偏重目录结构、类与接口，非研发背景阅读成本较高</li>
              <li>容易停留在实现细节，忽略用户决策点与体验取舍</li>
              <li>架构图偏向模块依赖，不便直接拿来做产品讨论</li>
            </ul>
          </div>
          <div class="method-card featured">
            <span class="method-tag">pm-repo-teardown 思路</span>
            <h3>65% 产品体验 + 35% 定位增长</h3>
            <ul>
              <li><strong>65% 体验与机制</strong>：梳理用户旅程、核心功能规格、隐性防呆与 AI 约束边界</li>
              <li><strong>35% 定位与生态</strong>：结合公开信息整理差异化切入点、同类对比与社区真实反馈</li>
              <li><strong>产品视角配图</strong>：用简洁 SVG 呈现服务蓝图与信息流转，方便团队一起复盘</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="skill">
      <div class="container">
        <div class="skill-panel">
          <div>
            <div class="hero-kicker">Open-Source Skill · MIT License</div>
            <h2>把 <code>pm-repo-teardown</code> 装进你的 AI 助手，一起研究好产品</h2>
            <p>支持 Claude Code、OpenAI Codex、Cursor 与 Antigravity。给它你想学习的公开 GitHub 仓库或本地目录，就能辅助整理出一份结构清晰、可离线浏览的产品拆解笔记。</p>
            <ul class="skill-points">
              <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>内置 <code>SKILL.md</code> 产品语言约束与 10 条简洁 SVG 配图建议</span></li>
              <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>附带 <code>run-codex-teardown.sh</code>，支持单仓拆解或批量整理对比</span></li>
              <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>完全开源共享，欢迎提 Issue 纠错、补充案例或改进模板</span></li>
            </ul>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <a class="btn-primary" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">访问 GitHub 仓库</a>
              <a class="btn-secondary" href="${GITHUB_REPO}/blob/main/skills/pm-repo-teardown/SKILL.md" target="_blank" rel="noopener noreferrer">查看 SKILL.md</a>
            </div>
          </div>

          <div class="code-card">
            <div class="code-head">
              <span>Quickstart · Codex / Claude Code / Cursor</span>
              <button type="button" class="copy-btn" id="copy-cmd-btn">复制命令</button>
            </div>
            <pre id="install-cmd"><span class="code-comment"># 1. 克隆仓库（含 Skill、辅助脚本与已整理笔记）</span>
git clone ${GITHUB_REPO}.git
cd open-product-notes

<span class="code-comment"># 2. 安装 pm-repo-teardown Skill 到 Codex / Claude Code</span>
mkdir -p ~/.codex/skills ~/.claude/skills
cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown
cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown

<span class="code-comment"># 3. 试跑一个你关注的 GitHub 开源项目</span>
./scripts/run-codex-teardown.sh pingdotgg/t3code</pre>
          </div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:8px;">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="section-kicker">Panda AI Ecosystem</div>
            <h2 class="section-title">Panda AI 其他开源与学习子站</h2>
            <p class="section-desc">原 pandaai.me 的 AI Coding Showcase 与 Model Arena 已完整迁移至 showcase.pandaai.me，原有内容均继续保留访问。</p>
          </div>
        </div>
        <div class="eco-grid">
          <a class="eco-card" href="${SHOWCASE_URL}" target="_blank" rel="noopener noreferrer">
            <div class="eco-host">showcase.pandaai.me</div>
            <div class="eco-name">AI Coding Showcase</div>
            <p class="eco-desc">原主站迁移至此：多模型编程作品展、Model Arena 横向对比与 Prompt Vault。</p>
          </a>
          <a class="eco-card" href="https://styles.pandaai.me/" target="_blank" rel="noopener noreferrer">
            <div class="eco-host">styles.pandaai.me</div>
            <div class="eco-name">Panda Styles Hub</div>
            <p class="eco-desc">官网设计风格参考库与可复用设计令牌整理。</p>
          </a>
          <a class="eco-card" href="https://prompts.pandaai.me/" target="_blank" rel="noopener noreferrer">
            <div class="eco-host">prompts.pandaai.me</div>
            <div class="eco-name">Panda Prompts Hub</div>
            <p class="eco-desc">日常沉淀的结构化提示词与实用模板分享。</p>
          </a>
          <a class="eco-card" href="https://images.pandaai.me/" target="_blank" rel="noopener noreferrer">
            <div class="eco-host">images.pandaai.me</div>
            <div class="eco-name">Panda Images Hub</div>
            <p class="eco-desc">AI 视觉模型出图效果对比与设计参考记录。</p>
          </a>
        </div>

        <div class="notice-box">
          <strong>致谢与内容声明：</strong>本站所有拆解笔记均为非商业性质的独立学习与研究记录，基于各开源项目在分析当日的公开仓库信息整理而成，仅代表个人学习理解，不代表原项目官方立场。所有提及项目的名称、商标与原始代码版权均归原开源作者与社区所有。由于开源项目持续演进，快照数据可能与最新版本存在差异；如原作者或社区朋友发现事实疏漏，或希望调整、下架相关条目，欢迎随时在
          <a href="${GITHUB_REPO}/issues" target="_blank" rel="noopener noreferrer" style="color:var(--accent);text-decoration:underline;">GitHub Issues</a>
          告知，我们将第一时间更正或移除。
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-inner">
      <div>© 2026 <strong>Panda AI</strong> (pandaai.me) · <code>pm-repo-teardown</code> · MIT License</div>
      <div class="footer-links">
        <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub 仓库</a>
        <a href="${GITHUB_REPO}/issues" target="_blank" rel="noopener noreferrer">勘误与反馈</a>
        <a href="${SHOWCASE_URL}" target="_blank" rel="noopener noreferrer">AI Showcase</a>
        <a href="/sitemap.xml">Sitemap</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </div>
  </footer>

  <script>
    (() => {
      const grid = document.getElementById('report-grid');
      const cards = Array.from(grid.querySelectorAll('.report-card'));
      const pills = Array.from(document.querySelectorAll('.pill'));
      const searchInput = document.getElementById('search-input');
      const sortSelect = document.getElementById('sort-select');
      const resultCount = document.getElementById('result-count');
      const emptyState = document.getElementById('empty-state');
      let activeCat = 'all';

      function apply() {
        const q = (searchInput.value || '').trim().toLowerCase();
        const sortBy = sortSelect.value;
        const sorted = [...cards].sort((a, b) => {
          if (sortBy === 'date') {
            return b.dataset.date.localeCompare(a.dataset.date) || Number(b.dataset.stars) - Number(a.dataset.stars);
          }
          return Number(b.dataset.stars) - Number(a.dataset.stars);
        });
        let visible = 0;
        for (const card of sorted) {
          const catOk = activeCat === 'all' || card.dataset.cat === activeCat;
          const qOk = !q || card.dataset.search.includes(q);
          const show = catOk && qOk;
          card.style.display = show ? '' : 'none';
          if (show) visible++;
          grid.appendChild(card);
        }
        resultCount.textContent = '显示 ' + visible + ' / ' + cards.length + ' 份笔记';
        emptyState.style.display = visible === 0 ? 'block' : 'none';
      }

      pills.forEach((p) => {
        p.addEventListener('click', () => {
          activeCat = p.dataset.cat;
          pills.forEach((x) => x.classList.toggle('active', x === p));
          apply();
        });
      });
      searchInput.addEventListener('input', apply);
      sortSelect.addEventListener('change', apply);

      const copyBtn = document.getElementById('copy-cmd-btn');
      copyBtn.addEventListener('click', async () => {
        const raw = [
          'git clone ${GITHUB_REPO}.git',
          'cd open-product-notes',
          'mkdir -p ~/.codex/skills ~/.claude/skills',
          'cp -R skills/pm-repo-teardown ~/.codex/skills/pm-repo-teardown',
          'cp -R skills/pm-repo-teardown ~/.claude/skills/pm-repo-teardown',
          './scripts/run-codex-teardown.sh pingdotgg/t3code',
        ].join('\\n');
        try {
          await navigator.clipboard.writeText(raw);
          copyBtn.textContent = '已复制';
          setTimeout(() => (copyBtn.textContent = '复制命令'), 1800);
        } catch {
          copyBtn.textContent = '请手动复制';
        }
      });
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
  <title>页面未找到 — Panda AI · Open Product Notes</title>
  <meta name="robots" content="noindex, follow" />
  <link rel="icon" href="/brand/favicon.ico" />
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1220;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Inter",sans-serif;padding:24px}
    .box{max-width:520px;text-align:center;padding:36px;border-radius:16px;background:rgba(15,23,42,.85);border:1px solid rgba(148,163,184,.25)}
    h1{margin:0 0 10px;font-size:28px}
    p{margin:0 0 22px;color:#cbd5e1;font-size:14.5px;line-height:1.7}
    .btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
    a{padding:10px 16px;border-radius:9px;text-decoration:none;font-weight:700;font-size:14px}
    .p{background:#fbbf24;color:#0b1220}
    .s{background:rgba(255,255,255,.1);color:#f8fafc;border:1px solid rgba(255,255,255,.2)}
  </style>
</head>
<body>
  <div class="box">
    <h1>404 · 页面不存在</h1>
    <p>如果你在寻找原 pandaai.me 的 AI Coding Showcase / Model Arena 作品页，它已完整迁移至独立子域 showcase.pandaai.me。</p>
    <div class="btns">
      <a class="p" href="/">返回 Open Product Notes 主站</a>
      <a class="s" href="${SHOWCASE_URL}">前往 showcase.pandaai.me</a>
    </div>
  </div>
</body>
</html>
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

function renderLlms(reports, totalStarsK) {
  return `# Panda AI — Open Product Notes

> A practical open-source Agent Skill (\`pm-repo-teardown\`) and ${reports.length} independent product learning notes (${totalStarsK}k+ GitHub Stars covered) to help Product Managers and indie builders understand open-source AI repositories in plain product language.
> All notes are non-commercial educational teardowns referencing public repository docs and community discussions; all trademarks and source code belong to their respective open-source authors.

## Main Links
- Official Hub: ${SITE_ORIGIN}/
- Open-Source GitHub Repository: ${GITHUB_REPO}
- SKILL.md Specification: ${GITHUB_REPO}/blob/main/skills/pm-repo-teardown/SKILL.md
- Migrated AI Coding Showcase & Model Arena: ${SHOWCASE_URL}

## Product Learning Notes (${reports.length})
${reports
  .map(
    (r) =>
      `- [${r.name} (${r.repo}, ${r.stars} Stars) — ${r.headline}](${r.canonical}): ${r.verdict}`
  )
  .join('\n')}
`;
}

async function main() {
  const catalog = JSON.parse(await readFile(join(PUBLIC_DIR, 'reports/catalog.json'), 'utf8'));
  const totalStarsK = Math.round(catalog.reports.reduce((a, r) => a + (r.stars_num || 0), 0) / 1000);

  await Promise.all([
    writeFile(join(PUBLIC_DIR, 'index.html'), renderIndex(catalog), 'utf8'),
    writeFile(join(PUBLIC_DIR, '404.html'), render404(), 'utf8'),
    writeFile(join(PUBLIC_DIR, 'sitemap.xml'), renderSitemap(catalog.reports), 'utf8'),
    writeFile(join(PUBLIC_DIR, 'robots.txt'), renderRobots(), 'utf8'),
    writeFile(join(PUBLIC_DIR, 'llms.txt'), renderLlms(catalog.reports, totalStarsK), 'utf8'),
  ]);

  console.log(`Built pandaai.me hub + SEO assets for ${catalog.reports.length} reports (${totalStarsK}k+ Stars).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
