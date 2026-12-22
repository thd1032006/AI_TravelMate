// Generate static HTML so the navigation works before JavaScript loads.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../public');
const read = name => fs.readFileSync(path.join(root,name),'utf8').trim();
const nav = read('components/header-nav.html');
const header = read('components/site-header.html').replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/, nav);
const brand = header.match(/<a href="\/"[^>]+>.*?<\/a>/)[0];
for (const name of fs.readdirSync(root).filter(n => n.endsWith('.html'))) {
  const file = path.join(root, name);
  const original = fs.readFileSync(file, 'utf8');
  let html = original.replace(/^\s*<link [^\n>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*$/gm, '')
    .replace(/,\s*maximum-scale=1(?:\.0)?,\s*user-scalable=no/g, '')
    .replace(/fetch\('\/components\/header-nav\.html'\)[^;]*;(\s*\}\);)?/g, '');
  if (html.includes('/js/app.js') && name !== 'admin-dashboard.html') {
    html = html.replace(/<header class="site-header"[^>]*>[\s\S]*?<\/header>/,header);
  } else {
    html = html.replace(/<a [^>]*class="site-logo(?: tt-brand)?"[^>]*>[\s\S]*?<\/a>/,brand);
  }
  if (!html.includes('name="theme-color"')) html=html.replace('</head>', '  <meta name="theme-color" content="#05271f">\n</head>');
  if (!html.includes('name="robots"') && /^(?:admin|login|register|profile|traveler|my-|review|community|trip-|planner|404)/.test(name)) {
    html=html.replace('</head>', '  <meta name="robots" content="noindex,nofollow">\n</head>');
  }
  if (original!==html) fs.writeFileSync(file,html);
}