const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
};

const TEXT_TYPES = new Set([
  'text/html',
  'application/json',
  'application/xml',
  'text/xml',
  'text/plain',
]);

const SHOWCASE_PAGE = /^\/(?:models|compare|prompts)(?:\/[a-z0-9-]+)?\/?$|^\/showcase\/[a-z0-9-]+\/?$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === 'pandaai.me' || url.hostname === 'www.pandaai.me') {
      const movedPage = SHOWCASE_PAGE.test(url.pathname);
      if (movedPage || url.pathname === '/video-sitemap.xml') {
        url.protocol = 'https:';
        url.hostname = 'showcase.pandaai.me';
        url.port = '';
        if (movedPage && !url.pathname.endsWith('/')) url.pathname += '/';
        return new Response(null, {
          status: 301,
          headers: { ...SECURITY_HEADERS, Location: url.href },
        });
      }
    }

    // Canonical redirect: http -> https and www.pandaai.me -> pandaai.me
    if ((url.hostname === 'pandaai.me' && url.protocol === 'http:') || url.hostname === 'www.pandaai.me') {
      url.protocol = 'https:';
      url.hostname = 'pandaai.me';
      url.port = '';
      return new Response(null, {
        status: 301,
        headers: { ...SECURITY_HEADERS, Location: url.href },
      });
    }

    // Convenience redirect: /reports/<slug> or /reports/<slug>/ -> /reports/<slug>.html
    const cleanMatch = url.pathname.match(/^\/reports\/([a-z0-9-]+)\/?$/);
    if (cleanMatch) {
      url.pathname = `/reports/${cleanMatch[1]}.html`;
      return new Response(null, {
        status: 301,
        headers: { ...SECURITY_HEADERS, Location: url.href },
      });
    }

    // Serve root index cleanly when html_handling is "none"
    let assetRequest = request;
    if (url.pathname === '/' || url.pathname === '') {
      const idxUrl = new URL('/index.html', url.origin);
      assetRequest = new Request(idxUrl, request);
    }

    const asset = await env.ASSETS.fetch(assetRequest);
    const headers = new Headers(asset.headers);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      headers.set(name, value);
    }

    const contentType = headers.get('Content-Type')?.split(';', 1)[0];
    if (contentType === 'text/html' && url.hostname.endsWith('.workers.dev')) {
      headers.set('X-Robots-Tag', 'noindex, follow');
    }

    if (asset.status === 200 || asset.status === 304) {
      if (url.pathname.startsWith('/brand/')) {
        headers.set('Cache-Control', 'public, max-age=604800');
      } else if (TEXT_TYPES.has(contentType)) {
        headers.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
      }
    }

    return new Response(asset.body, {
      status: asset.status,
      statusText: asset.statusText,
      headers,
    });
  },
};
