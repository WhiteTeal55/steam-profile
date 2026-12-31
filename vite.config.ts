import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
import path from 'node:path'
import type { ServerResponse } from 'node:http'
import { handleProfileApi } from './src/shared/profile-api.ts'
import { resolveProfilePathInput } from './src/shared/steam-id.ts'
import { getSingleHeader, isAllowedRequest } from './src/server/guard.ts'

const DEV_PORT = 19968

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

function steamApiDevPlugin(): Plugin {
  return {
    name: 'steam-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/profile', async (req, res) => {
        const address = server.httpServer?.address()
        const activePort = address && typeof address === 'object' ? address.port : DEV_PORT
        if (!isAllowedRequest(req.headers, activePort)) {
          sendJson(res, 403, { error: 'Forbidden' })
          return
        }
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method Not Allowed' })
          return
        }
        try {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const apiKey = getSingleHeader(req.headers, 'x-steam-api-key')
          const result = await handleProfileApi(resolveProfilePathInput(url.pathname), apiKey)
          sendJson(res, result.status, result.body)
        } catch (error) {
          sendJson(res, 500, {
            error: error instanceof Error ? error.message : String(error),
          })
        }
      })
    },
  }
}

function bundleDeployPlugin(): Plugin {
  const rootDir = import.meta.dirname
  const distDir = path.join(rootDir, 'dist')
  return {
    name: 'bundle-deploy-output',
    apply: 'build',
    buildStart() {
      fs.rmSync(distDir, { recursive: true, force: true })
    },
    closeBundle() {
      fs.cpSync(path.join(rootDir, 'src/server'), path.join(distDir, 'server'), { recursive: true })
      fs.cpSync(path.join(rootDir, 'src/shared'), path.join(distDir, 'shared'), { recursive: true })
      fs.copyFileSync(path.join(rootDir, 'package.json'), path.join(distDir, 'package.json'))
    },
  }
}

export default defineConfig({
  root: 'src/web',
  base: '/',
  plugins: [vue(), steamApiDevPlugin(), bundleDeployPlugin()],
  build: {
    outDir: '../../dist/public',
    emptyOutDir: true,
  },
  server: {
    host: '127.0.0.1',
    port: DEV_PORT,
    strictPort: true,
    open: false,
    watch: {
      ignored: ['**/dist', '**/dist/**'],
    },
  },
})
