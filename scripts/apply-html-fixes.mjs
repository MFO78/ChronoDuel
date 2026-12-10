import fs from 'node:fs';

const targetPath = process.argv[2] || './index.html';
let html = fs.readFileSync(targetPath, 'utf8');
const applied = [];

// 1. WCAG 1.4.4: Allow pinch-to-zoom by removing maximum-scale=1.0 and user-scalable=no
const viewportRegex = /<meta\s+name="viewport"\s+content="[^"]*">/i;
if (viewportRegex.test(html)) {
  html = html.replace(
    viewportRegex,
    '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">'
  );
  applied.push('Fixed WCAG 1.4.4 viewport meta tag (removed user-scalable=no and maximum-scale=1.0)');
}

// 2. Remove deprecated apple-mobile-web-app-capable meta tag
const appleCapableRegex = /^\s*<meta\s+name="apple-mobile-web-app-capable"\s+content="yes">\r?\n?/im;
if (appleCapableRegex.test(html)) {
  html = html.replace(appleCapableRegex, '');
  applied.push('Removed deprecated apple-mobile-web-app-capable meta tag');
}

// 3. Inject manifest and SVG icon links into <head> if missing
if (!/rel="manifest"/i.test(html)) {
  html = html.replace(
    /(<meta\s+name="theme-color"[^>]*>)/i,
    '$1\n  <link rel="manifest" href="./manifest.webmanifest">\n  <link rel="icon" href="./icons/icon.svg" type="image/svg+xml">'
  );
  applied.push('Added manifest.webmanifest and SVG icon links');
}

// 4. Replace Tailwind Play CDN script with compiled production CSS
const tailwindCdnRegex = /<script\s+src="https:\/\/cdn\.tailwindcss\.com"><\/script>/i;
if (tailwindCdnRegex.test(html)) {
  html = html.replace(
    tailwindCdnRegex,
    '<link rel="stylesheet" href="./styles/tailwind.min.css">'
  );
  applied.push('Replaced Tailwind Play CDN with precompiled ./styles/tailwind.min.css');
}

// 5. Remove redundant role="banner" from top-level <header>
const headerBannerRegex = /(<header\b[^>]*?)\s+role="banner"/i;
if (headerBannerRegex.test(html)) {
  html = html.replace(headerBannerRegex, '$1');
  applied.push('Removed redundant role="banner" from <header>');
}

// 6. Add 100vh fallback before min-height: 100dvh
if (!html.includes('min-height: 100vh;') && html.includes('min-height: 100dvh;')) {
  html = html.replace(
    'min-height: 100dvh;',
    'min-height: 100vh;\n      min-height: 100dvh;'
  );
  applied.push('Added 100vh fallback before 100dvh');
}

// 7. Relax mobile body overflow lock so 200% zoom does not clip controls
const mobileOverflowRegex = /(@media\s*\(max-width:\s*1023px\)\s*\{\s*html,\s*body\s*\{[^}]*?)overflow:\s*hidden;/;
if (mobileOverflowRegex.test(html)) {
  html = html.replace(mobileOverflowRegex, '$1overflow-x: hidden;\n        overflow-y: auto;');
  applied.push('Relaxed mobile body overflow lock to allow vertical scroll when zoomed');
}

// 8. Register Service Worker if not already registered
if (!/serviceWorker\.register\s*\(/i.test(html)) {
  const swSnippet = `\n  <script>\n    if ('serviceWorker' in navigator) {\n      window.addEventListener('load', () => {\n        navigator.serviceWorker.register('./sw.js').catch(() => {});\n      });\n    }\n  </script>\n</body>`;
  html = html.replace(/<\/body>/i, swSnippet);
  applied.push('Added Service Worker registration before </body>');
}

fs.writeFileSync(targetPath, html, 'utf8');
console.log(`Updated ${targetPath} (${applied.length} fixes applied):`);
for (const item of applied) {
  console.log(`- ${item}`);
}
