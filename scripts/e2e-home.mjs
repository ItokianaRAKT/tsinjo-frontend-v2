/**
 * E2E des quatre écrans Figma Make (Chrome headless) :
 *  npm run build && npm run preview, puis node scripts/e2e-home.mjs
 */
import { chromium } from 'playwright-core'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4173'

function expect(condition, message) {
  if (!condition) throw new Error(`Échec : ${message}`)
}

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

try {
  await page.goto(`${BASE_URL}/`)
  await page.locator('.hero-title').waitFor()
  expect(
    (await page.locator('.hero-title').innerText()).replace(/\s+/g, ' ') ===
      'Le bon goût de ne rien gaspiller.',
    'hero Make',
  )
  expect((await page.locator('.hero .photo-placeholder.hero-photo').count()) === 1, 'hero Make')
  expect((await page.getByRole('heading', { name: /À sauver aujourd’hui/ }).count()) === 1, 'offres')
  expect((await page.locator('.mission-benefits > div').count()) === 3, 'bénéfices mission')
  expect((await page.locator('.step').count()) === 4, 'quatre étapes')

  await page.getByRole('button', { name: /Découvrir les offres/ }).click()
  await page.getByRole('heading', { name: /Découvrir/ }).waitFor()
  expect(new URL(page.url()).pathname === '/explorer', 'bouton hero -> catalogue')
  expect((await page.locator('.category-list button').count()) === 10, 'catégories Make')
  expect((await page.locator('.search-field').count()) === 1, 'champ de recherche Make')
  expect(
    (await page.locator('.catalog-grid, .empty-state').count()) > 0,
    'grille ou état vide du catalogue',
  )

  await page.getByRole('link', { name: 'Réservation' }).click()
  await page.getByRole('heading', { name: /Mes réservations/ }).waitFor()
  expect((await page.locator('.reservation-tabs button').count()) === 2, 'onglets Make')
  expect((await page.locator('.reservations-hero img').count()) === 1, 'visuel réservations')

  await page.getByRole('link', { name: 'Espace commerçant' }).click()
  await page.getByRole('heading', { name: /Publier un produit/ }).waitFor()
  expect(
    (await page.locator('.merchant-page section.frame a[href="/login"]').count()) === 1,
    'accès protégé',
  )
  expect((await page.locator('footer').count()) === 0, 'pas de pied de page sur /merchant')

  console.log('✅ Figma Make : accueil, catalogue, réservations et publication OK')
} finally {
  await browser.close()
}
