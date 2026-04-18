// inject-env.js
// Runs during Netlify build. Reads SUPABASE_URL and SUPABASE_ANON_KEY
// from Netlify Environment Variables and embeds them safely into the HTML.

const fs   = require('fs');
const path = require('path');

const SRC  = path.join(__dirname, 'life-tracker.html');
const DIST = path.join(__dirname, 'dist');
const OUT  = path.join(DIST, 'index.html');

const url  = process.env.SUPABASE_URL      || '';
const key  = process.env.SUPABASE_ANON_KEY || '';

if (!url || !key) {
  console.warn(
    '[inject-env] WARNING: SUPABASE_URL or SUPABASE_ANON_KEY not set. ' +
    'App will run in offline mode.'
  );
}

// Read source HTML
let html = fs.readFileSync(SRC, 'utf8');

// Inject a tiny env object right before </head> so the app can read it
const envScript = `<script>
  window.__env = {
    SUPABASE_URL:      ${JSON.stringify(url)},
    SUPABASE_ANON_KEY: ${JSON.stringify(key)}
  };
</script>`;

html = html.replace('</head>', envScript + '\n</head>');

// Write to /dist
if (!fs.existsSync(DIST)) fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(OUT, html, 'utf8');

console.log('[inject-env] Built → dist/index.html');
console.log('[inject-env] Supabase URL injected:', url ? '✓' : '✗ (missing)');
console.log('[inject-env] Supabase Key injected:', key ? '✓' : '✗ (missing)');
