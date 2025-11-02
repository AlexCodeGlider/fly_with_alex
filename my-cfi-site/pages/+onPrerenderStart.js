// Generate sitemap.xml automatically from the list of pages Vike will pre-render.
// Runs once at build-time before pre-rendering starts.
// Output: dist/client/sitemap.xml

export { onPrerenderStart }

import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'

/** @typedef {{ pageContexts: Array<{ urlPathname?: string, urlOriginal?: string }> }} PrerenderContext */

/**
 * @param {PrerenderContext} prerenderContext
 */
async function onPrerenderStart(prerenderContext) {
  const base =
    process.env.VITE_SITE_URL ||
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) ||
    'https://your-domain.com'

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

  const urls = paths.map((p) => {
    const lastmod = getRouteLastModIso(p) || new Date().toISOString()
    return {
      loc: toAbs(p),
      changefreq: 'weekly',
      priority: p === '/' ? '1.0' : '0.8',
      lastmod,
    }
  })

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

// Compute lastmod for a route from Git commit dates of relevant source files.
function getRouteLastModIso(pathname) {
  const routeDir = pathname === '/' ? path.join('pages', 'index') : path.join('pages', pathname.replace(/^\//, '').replace(/\/$/, ''))

  const candidates = [
    // +Page runtime file
    resolveFirstExisting([
      path.join(routeDir, '+Page.jsx'),
      path.join(routeDir, '+Page.tsx'),
      path.join(routeDir, '+Page.js'),
      path.join(routeDir, '+Page.ts'),
    ]),
    // Page-specific meta files
    resolveFirstExisting([
      path.join(routeDir, '+title.js'),
      path.join(routeDir, '+description.js'),
    ]),
    // Global head and main content component
    resolveIfExists(path.join('pages', '+Head.jsx')),
    resolveIfExists(path.join('src', 'CFISite.jsx')),
  ].filter(Boolean)

  let latest = 0
  for (const file of candidates) {
    const ts = getGitLastCommitMs(file) || getFsMtimeMs(file)
    if (ts && ts > latest) latest = ts
  }
  return latest ? new Date(latest).toISOString() : null
}

function resolveFirstExisting(pathsArr) {
  for (const p of pathsArr) {
    if (fileExists(p)) return p
  }
  return null
}

function resolveIfExists(p) {
  return fileExists(p) ? p : null
}

function fileExists(relPath) {
  try {
    return fs.existsSync(path.join(process.cwd(), relPath))
  } catch {
    return false
  }
}

function getGitLastCommitMs(relPath) {
  try {
    const abs = path.join(process.cwd(), relPath)
    // ISO 8601 date, e.g., 2025-10-31T12:34:56-07:00
    const out = execSync(`git log -1 --format=%cI -- ${JSON.stringify(abs)}`, {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'ignore'],
      encoding: 'utf8',
    }).trim()
    const d = Date.parse(out)
    return Number.isFinite(d) ? d : null
  } catch {
    return null
  }
}

function getFsMtimeMs(relPath) {
  try {
    const abs = path.join(process.cwd(), relPath)
    const st = fs.statSync(abs)
    return st.mtimeMs || st.mtime?.getTime?.() || null
  } catch {
    return null
  }
}
