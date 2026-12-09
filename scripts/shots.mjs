/**
 * Captures desktop / tablet / mobile des pages dans /tmp/opencode/shots :
 *  npm run build && npm run preview, puis node scripts/shots.mjs
 */
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4173'
const OUT_DIR = process.env.SHOTS_DIR ?? '/tmp/opencode/shots'

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 834, height: 1112 },
  { name: 'mobile', width: 390, height: 844 },
]

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'explorer', path: '/explorer' },
  { name: 'reservations', path: '/reservations' },
  { name: 'merchant', path: '/merchant' },
  { name: 'login', path: '/login' },
]

const browser = await chromium.launch({ channel: 'chrome', headless: true })

try {
  for (const viewport of VIEWPORTS) {
    const dir = `${OUT_DIR}/${viewport.name}`
    await mkdir(dir, { recursive: true })
    const page = await browser.newPage({ viewport })
    for (const target of PAGES) {
      await page.goto(`${BASE_URL}${target.path}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(300)
      await page.screenshot({ path: `${dir}/${target.name}.png`, fullPage: true })
      console.log(`📸 ${viewport.name}/${target.name}.png`)
    }
    await page.close()
  }
} finally {
  await browser.close()
}

console.log(`✅ Captures dans ${OUT_DIR}`)
