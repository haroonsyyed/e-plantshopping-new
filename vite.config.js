import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sendReceipt } from './server/sendReceipt.js'

function orderReceiptPlugin() {
  const attach = (server) => {
    server.middlewares.use('/api/order-receipt', (req, res) => {
      const remote = req.socket.remoteAddress
      const isLocal = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1'
      if (!isLocal) {
        res.statusCode = 403
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: false, error: 'Receipts can only be sent from this computer.' }))
        return
      }

      if (req.method !== 'POST') {
        res.statusCode = 405
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
        return
      }

      const chunks = []
      req.on('data', (chunk) => {
        chunks.push(chunk)
        if (Buffer.concat(chunks).length > 20000) {
          req.destroy()
        }
      })
      req.on('end', async () => {
        try {
          const order = JSON.parse(Buffer.concat(chunks).toString('utf8'))
          await sendReceipt(order)
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true }))
        } catch (error) {
          res.statusCode = error instanceof SyntaxError ? 400 : 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({
            ok: false,
            error: error.message || 'The receipt could not be sent.',
          }))
        }
      })
    })
  }

  return {
    name: 'order-receipt',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  base: "/shoppingreact",
  plugins: [react(), orderReceiptPlugin()],
})
