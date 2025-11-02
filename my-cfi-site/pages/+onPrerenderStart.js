// Generate sitemap.xml automatically from the list of pages Vike will pre-render.
// Runs once at build-time before pre-rendering starts.
// Output: dist/client/sitemap.xml

export { onPrerenderStart }

import fs from 'node:fs'
import path from 'node:path'

/** @typedef {{ pageContexts: Array<{ urlPathname?: string, urlOriginal?: string }> }} PrerenderContext */

/**
 * @param {PrerenderContext} prerenderContext
 */
async function onPrerenderStart(prerenderContext) {
  const base =
    process.env.VITE_SITE_URL ||
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
    'https://your-domain.com'

  const now = new Date().toISOString()

  const toAbs = (pathname) => {
    try {
      return new URL(pathname || '/', base).toString()
    } catch {
      return `${String(base).replace(/\/$/, '')}/`
    }
  }

  // Collect unique pathnames of all pages to be prerendered
  const paths = Array.from(
    new Set(
      prerenderContext.pageContexts
        .map((pc) => pc.urlPathname || pc.urlOriginal || '/')
        .map((p) => (p ? (p.endsWith('/') ? p : `${p}/`) : '/'))
    )
  )

  const urls = paths.map((p) => ({
    loc: toAbs(p),
    changefreq: 'weekly',
    priority: p === '/' ? '1.0' : '0.8',
    lastmod: now,
  }))

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls
      .map(
        (u) =>
          `  <url>\n` +
          `    <loc>${escapeXml(u.loc)}</loc>\n` +
          `    <changefreq>${u.changefreq}</changefreq>\n` +
          `    <priority>${u.priority}</priority>\n` +
          `    <lastmod>${u.lastmod}</lastmod>\n` +
          `  </url>`
      )
      .join('\n') +
    '\n</urlset>\n'

  const outDir = path.join(process.cwd(), 'dist', 'client')
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml, 'utf8')
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
