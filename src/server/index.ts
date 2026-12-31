import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { handleProfileApi } from '../shared/profile-api.ts'
import { resolveProfilePathInput } from '../shared/steam-id.ts'
import { getSingleHeader, isAllowedRequest } from './guard.ts'

const DEFAULT_PORT = 20039
const DEFAULT_HOST = '127.0.0.1'
const portValue = Number(process.env.PORT?.trim() || process.argv[2])
const port =
  Number.isInteger(portValue) && portValue > 0 && portValue <= 65535 ? portValue : DEFAULT_PORT
const host = process.env.HOST?.trim() || DEFAULT_HOST

const distDir = path.resolve(import.meta.dirname, '../public')

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

function sendJson(res: http.ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(body))
}

function serveStatic(res: http.ServerResponse, pathname: string): void {
  const safePath = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '')
  let targetPath = path.resolve(
    distDir,
    `.${path.sep}${safePath === '/' ? 'index.html' : safePath}`,
  )
  const relative = path.relative(distDir, targetPath)

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    sendJson(res, 403, { error: 'Forbidden' })
    return
  }

  if (!fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
    const ext = path.extname(pathname)
    if (ext) {
      sendJson(res, 404, { error: 'Not Found' })
      return
    }
    targetPath = path.join(distDir, 'index.html')
  }

  if (!fs.existsSync(targetPath)) {
    sendJson(res, 503, { error: '未找到前端产物 index.html，请先运行 pnpm run build。' })
    return
  }

  const ext = path.extname(targetPath).toLowerCase()
  const contentType = MIME_TYPES[ext] ?? 'application/octet-stream'
  res.writeHead(200, { 'Content-Type': contentType })
  fs.createReadStream(targetPath).pipe(res)
}

const server = http.createServer(async (req, res) => {
  try {
    if (!isAllowedRequest(req.headers)) {
      sendJson(res, 403, { error: 'Forbidden' })
      return
    }
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
    if (url.pathname === '/api/profile' || url.pathname.startsWith('/api/profile/')) {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method Not Allowed' })
        return
      }
      const apiKey = getSingleHeader(req.headers, 'x-steam-api-key')
      const subpath = url.pathname.slice('/api/profile'.length)
      const result = await handleProfileApi(resolveProfilePathInput(subpath), apiKey)
      sendJson(res, result.status, result.body)
      return
    }
    serveStatic(res, decodeURIComponent(url.pathname))
  } catch (error) {
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : String(error),
    })
  }
})

server.listen(port, host, () => {
  console.log(`Steam Profile running at http://${host}:${port}`)
})
