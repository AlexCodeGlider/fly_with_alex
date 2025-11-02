// Global <head> handler for all routes: adds canonical URL (and og:url)
// Uses VITE_SITE_URL to compute absolute URLs during SSG/SSR.
// Set VITE_SITE_URL to your production origin, e.g. https://flywithalex.com
// Fallback remains a placeholder to avoid empty href in builds.

import { usePageContext } from 'vike-react/usePageContext'

export function Head() {
  const pageContext = usePageContext()
  const base = import.meta.env.VITE_SITE_URL || 'https://your-domain.com'
  const pathname = (pageContext && pageContext.urlPathname) || '/'

  let canonical
  try {
    // new URL ensures correct slash joining and absolute URL
    canonical = new URL(pathname, base).toString()
  } catch {
    canonical = base
  }

  return (
    <>
      <link rel="canonical" href={canonical} />
      <meta property="og:url" content={canonical} />
    </>
  )
}
