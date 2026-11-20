/**
 * E2E « Publication » des nouveaux champs dans Chrome headless :
 *  1. date de retrait par défaut = aujourd’hui, champs « Autre » masqués ;
 *  2. boutons + / − du stepper numérique (flèches natives masquées) ;
 *  3. « Autre » sans précision -> erreurs Zod, puis soumission valide ;
 *  4. carte « Mes publications » : unité et quartier personnalisés,
 *     date + heure combinées en libellé de retrait, DLC formatée.
 *
 * Usage : npm run build && npm run preview, puis `node scripts/e2e-publish.mjs`.
 */
import { chromium } from 'playwright-core'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4173'
const BUTTON_NAME = /Publier l.offre/

function expect(condition, message) {
  if (!condition) throw new Error(`Échec : ${message}`)
}

async function readText(locator) {
  return (await locator.textContent()) ?? ''
}

/** Date locale en décalage de jours, au format ISO des `input[type="date"]`. */
const isoDay = (offset) => {
  const day = new Date()
  day.setDate(day.getDate() + offset)
  const pad = (part) => String(part).padStart(2, '0')
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`
}

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })

try {
  await page.goto(`${BASE_URL}/`)
  await page.getByRole('link', { name: 'Espace commerçant' }).click()
  await page.getByRole('heading', { name: 'Un surplus ? Offrez-lui une seconde chance.' }).waitFor()

  // 1. Défauts : date = aujourd’hui, aucun champ personnalisé rendu.
  expect(
    (await page.locator('#pickupDate').inputValue()) === isoDay(0),
    'date de retrait par défaut = aujourd’hui',
  )
  expect((await page.locator('#unitCustom').count()) === 0, 'aucun champ unité personnalisé')
  expect((await page.locator('#placeCustom').count()) === 0, 'aucun quartier personnalisé')
  const appearance = await page.locator('#quantity').evaluate((el) => getComputedStyle(el).appearance)
  expect(appearance === 'textfield', 'flèches natives du champ numérique masquées')
  const arrow = await page.locator('#unit ~ svg use').getAttribute('href')
  expect(arrow?.includes('i-chev') === true, 'flèche du sprite Icon dans le sélecteur')

  // 2. Stepper numérique : boutons + / − opérationnels.
  await page.fill('#name', 'Confiture de mangue')
  await page.locator('button[aria-label="Augmenter Quantité"]').click()
  expect((await page.locator('#quantity').inputValue()) === '1', 'bouton + : quantité = minimum')
  await page.locator('button[aria-label="Augmenter Quantité"]').click()
  expect((await page.locator('#quantity').inputValue()) === '2', 'bouton + : quantité incrémentée')
  await page.locator('button[aria-label="Diminuer Quantité"]').click()
  expect((await page.locator('#quantity').inputValue()) === '1', 'bouton − : quantité décrémentée')

  // 3. « Autre » sans précision -> erreurs Zod sous les champs conditionnels.
  await page.selectOption('#categoryId', 'autres')
  await page.fill('#description', 'Deux bocaux de confiture préparés ce week-end, prêts à partager.')
  await page.selectOption('#unit', 'Autre')
  expect((await page.locator('#unitCustom').count()) === 1, 'champ unité affiché avec « Autre »')
  await page.selectOption('#place', 'Autre')
  expect((await page.locator('#placeCustom').count()) === 1, 'champ quartier affiché avec « Autre »')
  await page.fill('#price', '3000')
  await page.fill('#pickupDate', isoDay(0))
  await page.fill('#pickupTime', '16:30')
  await page.fill('#dlc', isoDay(7))
  await page.getByRole('button', { name: BUTTON_NAME }).click()

  const unitError = page.locator('#unitCustom-error')
  await unitError.waitFor({ state: 'visible' })
  expect((await readText(unitError)).includes('Indiquez l’unité.'), 'erreur unité manquante')
  const placeError = page.locator('#placeCustom-error')
  await placeError.waitFor({ state: 'visible' })
  expect((await readText(placeError)).includes('Indiquez le nom du quartier.'), 'quartier manquant')

  // 4. Précisions saisies -> publication valide et affichage sur la carte.
  await page.fill('#unitCustom', 'bocal')
  await page.fill('#placeCustom', 'Tsaralalàna')
  await page.getByRole('button', { name: BUTTON_NAME }).click()
  const confirmation = page.getByRole('status')
  await confirmation.waitFor()
  expect((await readText(confirmation)).includes('Confiture de mangue'), 'confirmation nominative')

  const card = page.locator('article').filter({ hasText: 'Confiture de mangue' })
  await card.waitFor()
  const cardText = await readText(card)
  expect(cardText.includes('bocal restants'), 'unité personnalisée sur la carte')
  expect(cardText.includes('Tsaralalàna'), 'quartier personnalisé sur la carte')
  expect(cardText.includes('Aujourd’hui, 16 h 30'), 'date + heure combinées en libellé')
  const dlc = isoDay(7).split('-').reverse().join('/')
  expect(cardText.includes(`DLC ${dlc}`), 'DLC formatée affichée sur la carte')

  console.log('✅ Publication : champs « Autre », stepper, retrait et DLC OK')
} finally {
  await browser.close()
}
