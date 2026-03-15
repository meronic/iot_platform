import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'
import path from 'path'

function bookmarksSavePlugin() {
  return {
    name: 'bookmarks-save',
    configureServer(server) {
      server.middlewares.use('/api/save-bookmarks', (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; res.end(); return }
        let body = ''
        req.on('data', chunk => { body += chunk })
        req.on('end', () => {
          try {
            const { bookmarks, systemIcons, categoryIcons, colorMap } = JSON.parse(body)

            const bmsLines = bookmarks.map(b =>
              `  { id: ${b.id}, system: ${JSON.stringify(b.system||'')}, category: ${JSON.stringify(b.category||'')}, ` +
              `name: ${JSON.stringify(b.name||'')}, url: ${JSON.stringify(b.url||'')}, ` +
              `builtYear: ${JSON.stringify(b.builtYear||'')}, builder: ${JSON.stringify(b.builder||'')}, ` +
              `manager: ${JSON.stringify(b.manager||'')}, managerVendor: ${JSON.stringify(b.managerVendor||'')} },`
            ).join('\n')

            const toLines = obj =>
              Object.entries(obj).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')

            const content =
              `export const defaultBookmarks = [\n${bmsLines}\n]\n\n` +
              `export const systemIcons = {\n${toLines(systemIcons)}\n}\n\n` +
              `export const categoryIcons = {\n${toLines(categoryIcons)}\n}\n\n` +
              `export const colorMap = {\n${toLines(colorMap)}\n}\n`

            const filePath = path.resolve(process.cwd(), 'src/data/bookmarks.js')
            fs.writeFileSync(filePath, content, 'utf-8')

            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: true }))
          } catch (e) {
            res.statusCode = 500
            res.end(JSON.stringify({ ok: false, error: e.message }))
          }
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    bookmarksSavePlugin(),
  ],
  server: {
    watch: {
      // bookmarks.js 저장 시 HMR 루프 방지
      ignored: ['**/src/data/bookmarks.js'],
    },
  },
})
