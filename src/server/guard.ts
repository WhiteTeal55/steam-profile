import type { IncomingHttpHeaders } from 'node:http'

const ALLOWED_HOSTNAMES = new Set([
  '127.0.0.1',
  'localhost',
  '[::1]',
  ...(process.env.ALLOWED_HOSTS ?? '')
    .split(',')
    .map(item => item.trim().toLowerCase())
    .filter(Boolean),
])

export function getSingleHeader(headers: IncomingHttpHeaders, name: string): string | undefined {
  const value = headers[name]
  return Array.isArray(value) ? value[0] : value
}

function parseUrl(value: string): URL | null {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

export function isAllowedRequest(headers: IncomingHttpHeaders, expectedPort?: number): boolean {
  const rawHost = getSingleHeader(headers, 'host')?.trim()
  const parsedHost = rawHost ? parseUrl(`http://${rawHost}`) : null
  if (
    !parsedHost ||
    parsedHost.pathname !== '/' ||
    parsedHost.search ||
    parsedHost.hash ||
    parsedHost.username ||
    parsedHost.password ||
    !ALLOWED_HOSTNAMES.has(parsedHost.hostname) ||
    (expectedPort !== undefined && parsedHost.port !== String(expectedPort))
  ) {
    return false
  }

  if (getSingleHeader(headers, 'sec-fetch-site')?.trim().toLowerCase() === 'cross-site') {
    return false
  }

  const rawOrigin = getSingleHeader(headers, 'origin')?.trim()
  if (rawOrigin === undefined) {
    return true
  }
  const parsedOrigin = rawOrigin && rawOrigin !== 'null' ? parseUrl(rawOrigin) : null
  return Boolean(
    parsedOrigin &&
    (parsedOrigin.protocol === 'http:' || parsedOrigin.protocol === 'https:') &&
    ALLOWED_HOSTNAMES.has(parsedOrigin.hostname) &&
    parsedOrigin.host === parsedHost.host,
  )
}
