/**
 * E2E des écrans principaux (Chrome headless) :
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
      'moins de gaspillage, plus de partage',
    'hero Make',
  )
  expect((await page.locator('.hero .photo-placeholder.hero-photo').count()) === 1, 'hero Make')
  const heroImage = await page.locator('.hero-photo').getAttribute('src')
  expect(heroImage.includes('home_hero-'), 'photo locale dans le hero')
  expect((await page.getByRole('heading', { name: /À sauver aujourd’hui/ }).count()) === 1, 'offres')
  expect((await page.locator('.mission-benefits > div').count()) === 3, 'bénéfices mission')
  expect((await page.locator('.step').count()) === 4, 'quatre étapes')
  const mask = await page.locator('.papicon').first().evaluate((el) => getComputedStyle(el).maskImage)
  expect(mask.includes('cdn.jsdelivr.net/gh/PapillonApp/Papicons'), 'icônes Papicons via CDN')

  // Navigation canonique : 5 entrées + actions d'authentification.
  const headerNav = page.locator('.header nav')
  expect((await headerNav.getByRole('link').count()) === 5, 'nav canonique à 5 entrées')
  for (const label of ['Accueil', 'Explorer', 'Mes réservations', 'Mes offres', 'Profile']) {
    expect((await headerNav.getByRole('link', { name: label, exact: true }).count()) === 1, `entrée ${label}`)
  }
  expect(
    (await page.locator('.header-auth').getByRole('link', { name: 'Se connecter' }).count()) === 1,
    'pilule Se connecter',
  )
  expect(
    (await page.locator('.header-auth').getByRole('link', { name: 'S’inscrire' }).count()) === 1,
    'pilule S’inscrire',
  )

  await page.getByRole('button', { name: /Découvrir les offres/ }).click()
  await page.getByRole('heading', { name: /Découvrir/ }).waitFor()
  expect(new URL(page.url()).pathname === '/explorer', 'bouton hero -> catalogue')
  expect((await page.locator('.category-list').count()) === 0, 'catégories hors grille')
  await page.getByRole('button', { name: /Toutes catégories/ }).click()
  expect((await page.locator('.category-menu [role="menuitem"]').count()) === 11, 'catégories dans le filtre')
  expect((await page.locator('.search-field').count()) === 1, 'champ de recherche Make')
  expect(
    (await page.locator('.catalog-intro-photo').getAttribute('src')).includes('exploration_page-'),
    'photo locale découverte',
  )
  expect(
    (await page.locator('.catalog-grid, .empty-state').count()) > 0,
    'grille ou état vide du catalogue',
  )
  expect((await page.locator('.pagination').count()) === 0, 'pagination masquée sans page suivante')
  expect((await page.getByText('À sauver', { exact: false }).count()) === 0, 'badge sans réduction retiré')

  await page.locator('.header').getByRole('link', { name: 'Mes réservations', exact: true }).click()
  await page.getByRole('heading', { name: /Mes réservations/ }).waitFor()
  expect((await page.locator('.reservation-tabs button').count()) === 2, 'onglets Make')
  expect((await page.locator('.reservations-hero img').count()) === 1, 'visuel réservations')
  expect(
    (await page.locator('.reservations-hero img').getAttribute('src')).includes('reservation_page-'),
    'photo locale réservations',
  )

  await page.locator('.header').getByRole('link', { name: 'Mes offres', exact: true }).click()
  await page.getByRole('heading', { name: /Mes produits/ }).waitFor()
  expect(
    (await page.locator('.merchant-hero-image img').getAttribute('src')).includes('mes_produits-'),
    'photo locale mes produits',
  )
  expect(
    (await page.locator('.merchant-page section.frame a[href="/login"]').count()) === 1,
    'accès protégé',
  )
  expect((await page.locator('footer').count()) === 1, 'pied de page sur /merchant')
  expect(
    (await page.locator('.header').evaluate((el) => getComputedStyle(el).height)) === '72px',
    'header 72px',
  )
  expect((await page.locator('footer .footer-nav a').count()) === 5, 'pied avec nav canonique')
  for (const label of ['Liens utiles', 'Suivez-nous', 'Restez informé', 'Votre email']) {
    expect((await page.getByText(label, { exact: false }).count()) === 0, `footer sans ${label}`)
  }

  // Authentification : plein écran, sans en-tête ni pied (design/connection.png).
  for (const path of ['/login', '/forgot-password', '/register', '/verify-phone']) {
    await page.goto(`${BASE_URL}${path}`)
    await page.locator('.auth-shell .auth-card h1').waitFor()
    expect((await page.locator('.header, footer').count()) === 0, `auth plein écran sur ${path}`)
    expect((await page.locator('.auth-back[href="/"]').count()) === 1, `retour accueil sur ${path}`)
  }

  // Écrans secondaires : même canvas, même en-tête, mêmes tokens.
  const secondary = [
    ['/profile', '.page-head'],
    ['/offers/00000000-0000-0000-0000-000000000000', '.notice'],
    ['/merchants/inconnu', '.page-head'],
    ['/adresse-inconnue', '.page-head'],
  ]
  for (const [path, selector] of secondary) {
    await page.goto(`${BASE_URL}${path}`)
    await page.locator(selector).first().waitFor()
    expect((await page.locator('.figma-page .header nav a').count()) === 5, `nav sur ${path}`)
    expect((await page.locator('footer').count()) === 1, `pied sur ${path}`)
    const style = await page.locator('.figma-page').evaluate((el) => {
      const computed = getComputedStyle(el)
      return { background: computed.backgroundColor, color: computed.color }
    })
    expect(style.background === 'rgb(246, 239, 225)', `fond papier sur ${path}`)
    expect(style.color === 'rgb(14, 46, 28)', `encre forêt sur ${path}`)
    const fonts = await page.evaluate(() => ({
      heading: getComputedStyle(document.querySelector('.figma-page h1')).fontFamily,
      body: getComputedStyle(document.querySelector('.figma-page')).fontFamily,
    }))
    expect(fonts.heading.includes('Fraunces'), `titre Fraunces sur ${path}`)
    expect(fonts.body.includes('Figtree'), `corps Figtree sur ${path}`)
  }

  // Mobile : barre d'onglets + panneau burger.
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await mobile.goto(`${BASE_URL}/`)
  expect(await mobile.locator('.mobile-tabbar').isVisible(), 'barre de navigation mobile')
  expect(
    (await mobile.getByRole('navigation', { name: 'Navigation mobile' }).getByRole('link').count()) === 3,
    'trois onglets mobiles',
  )
  await mobile
    .getByRole('navigation', { name: 'Navigation mobile' })
    .getByRole('link', { name: /Explorer/ })
    .click()
  expect(new URL(mobile.url()).pathname === '/explorer', 'navigation mobile')
  await mobile.locator('.burger').click()
  await mobile.locator('.nav-overlay').waitFor()
  expect((await mobile.locator('.nav-overlay a').count()) >= 5, 'panneau burger avec nav canonique')
  await mobile.locator('.nav-overlay').getByRole('link', { name: 'Accueil', exact: true }).click()
  expect(new URL(mobile.url()).pathname === '/', 'navigation depuis le panneau')
  expect((await mobile.locator('.nav-overlay').count()) === 0, 'panneau fermé après navigation')
  await mobile.close()

  console.log('✅ Navigation canonique, tokens et écrans secondaires alignés')
} finally {
  await browser.close()
}
