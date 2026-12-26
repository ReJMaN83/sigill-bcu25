// Runs the functions in api/ inside the development server, so one command starts everything.
import { text } from 'node:stream/consumers'
import type { Plugin } from 'vite'

const API_FOLDER = new URL('../api/', import.meta.url).pathname

// The same address-to-file rule as Vercel uses in production.
function findFunctionFile(pathname: string): string {
  const [, , , id, action] = pathname.split('/')
  if (!id) {
    return 'sessions/index.ts'
  }
  return action === 'signatures' ? 'sessions/[id]/signatures.ts' : 'sessions/[id]/index.ts'
}

export const devApi: Plugin = {
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const url = new URL(request.url ?? '/', 'http://localhost')
      if (!url.pathname.startsWith('/api/sessions')) {
        return next()
      }
      try {
        process.loadEnvFile(`${API_FOLDER}.env`)
        const functions = await server.ssrLoadModule(API_FOLDER + findFunctionFile(url.pathname))
        const body = request.method === 'POST' ? await text(request) : undefined
        const result: Response = await functions[request.method ?? 'GET'](
          new Request(url, { method: request.method, body }),
        )
        response.writeHead(result.status, { 'content-type': 'application/json' })
        response.end(await result.text())
      } catch (error) {
        next(error)
      }
    })
  },
}
