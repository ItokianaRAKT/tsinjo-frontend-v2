#!/usr/bin/env node
/**
 * Vérification automatisée d'accessibilité couleur (WCAG 2.2 AA + daltonisme).
 *
 * 1. Lit les jetons `--*` déclarés dans `src/index.css` et `src/styles/*.css`.
 * 2. Vérifie une liste déclarée de paires fg/bg (texte 4.5:1, composants et
 *    graphismes 3:1) en vision normale **et** sous protanopie, déutranopie et
 *    tritanopie (matrices de Machado 2009, sévérité 1.0, espace linéaire).
 * 3. Mesure la séparabilité des couleurs sémantiques (ΔE76 en CIE Lab).
 * 4. Refuse tout `var(--x)` sans déclaration correspondante — c'est ainsi que
 *    `--warn` a pu rester transparent pendant des semaines.
 *
 * `danger` est volontairement la seule pastille à polarité inverse (texte
 * blanc sur fond foncé) : sous daltonisme les nuances se confondent, la
 * structure (libellé + icône + polarité) porte l'information.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CSS_FILES = [
  'src/index.css',
  ...readdirSync(join(ROOT, 'src/styles'))
    .filter((f) => f.endsWith('.css'))
    .map((f) => join('src/styles', f)),
]

/* ---------- couleurs ---------- */

const hexToRgb = (hex) => {
  const s = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16))
}
const toHex = (rgb) =>
  '#' +
  rgb
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
    .join('')
const linearize = (c) => {
  const v = c / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const delinearize = (v) =>
  v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(linearize)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Machado et al. 2009, sévérité 1.0 (lignes sommées à 1 : le blanc est conservé). */
const CVD = {
  'protanopie': [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  'déutranopie': [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  'tritanopie': [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
}
const simulate = (matrix, hex) => {
  if (matrix === null) return hex
  const [r, g, b] = hexToRgb(hex).map(linearize)
  return toHex(
    matrix
      .map((row) => row[0] * r + row[1] * g + row[2] * b)
      .map((v) => delinearize(Math.max(0, Math.min(1, v))) * 255),
  )
}
const VISION = { 'vision normale': null, ...CVD }

const toLab = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(linearize)
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
  const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const [fx, fy, fz] = [f(X), f(Y), f(Z)]
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]
}
const deltaE = (a, b) => {
  const A = toLab(a)
  const B = toLab(b)
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2])
}

/* ---------- lecture des jetons ---------- */

const tokens = new Map()
const hexes = new Map()
for (const file of CSS_FILES) {
  const css = readFileSync(join(ROOT, file), 'utf8')
  for (const [, name, value] of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;}\n]+)/g)) {
    tokens.set(name, value.trim())
    if (/^#[0-9a-fA-F]{3,8}$/.test(value.trim())) hexes.set(name, value.trim())
  }
}
const color = (name) => {
  if (name.startsWith('#')) return name
  const value = hexes.get(name)
  if (value === undefined) {
    console.error(`✖ couleur inconnue : ${name}`)
    process.exitCode = 1
    return '#000000'
  }
  return value
}

/* ---------- paires déclarées ---------- */

const TEXT = 4.5 // texte courant
const LARGE = 3 // texte ≥ 24 px (ou ≥ 18,66 px gras)
const UI = 3 // composants d'interface et objets graphiques

const light = ['--color-paper', '--color-paper-2', '--color-surface', '#ffffff']
const semanticFg = ['--color-success', '--color-warning', '--color-info']
const semantic = [
  ['--color-success', '--color-success-bg'],
  ['--color-warning', '--color-warning-bg'],
  ['--color-info', '--color-info-bg'],
  ['--color-on-danger', '--color-danger'],
]
const tinted = ['#e2ebd3', '#f6e5c4', '#f8dcd8', '#d9e8f1', '#cfdccf']

const PAIRS = [
  // texte courant
  ...['--color-ink', '--color-ink-2'].flatMap((fg) =>
    light.map((bg) => [fg, bg, TEXT, 'texte courant']),
  ),
  ['#ffffff', '--color-ink', TEXT, 'texte sur fond encre'],
  ['--color-lime', '--color-ink', TEXT, 'texte lime sur encre'],
  ...semanticFg.flatMap((fg) => light.map((bg) => [fg, bg, TEXT, 'état sémantique'])),
  ...semantic.map(([fg, bg]) => [fg, bg, TEXT, 'pastille sémantique']),
  ...tinted.map((bg) => ['--color-ink', bg, TEXT, 'encre sur fond teinté']),
  ['--color-success', '#cfdccf', LARGE, 'point de légende'],
  ['--color-warning', '#cfdccf', LARGE, 'point de légende'],
  ['--color-star', '--color-paper', TEXT, 'étoiles de notation'],
  ['--color-star', '--color-surface', TEXT, 'étoiles de notation'],
  ['--color-star', '#ffffff', TEXT, 'étoiles de notation'],
  ['--coral', '--color-surface', TEXT, 'accent corail'],
  ['--color-leaf', '#ffffff', TEXT, 'lien carte'],
  // composants d'interface et objets graphiques
  ['--color-line-strong', '--color-paper', UI, 'contour de contrôle'],
  ['--color-line-strong', '--color-paper-2', UI, 'contour de contrôle'],
  ['--color-line-strong', '--color-surface', UI, 'contour de contrôle'],
  ['--color-line-strong', '#ffffff', UI, 'contour de contrôle'],
  ['--color-focus', '--color-paper', UI, 'anneau de focus'],
  ['--color-focus', '--color-paper-2', UI, 'anneau de focus'],
  ['--color-focus', '--color-surface', UI, 'anneau de focus'],
  ['--color-focus', '#ffffff', UI, 'anneau de focus'],
  ['--color-focus', '--color-lime', UI, 'anneau de focus'],
  ['--color-focus-halo', '--color-ink', UI, 'halo de focus'],
]

/* ---------- exécution ---------- */

let checked = 0
let failed = 0
const fail = (message) => {
  failed += 1
  console.log(`  ✖ ${message}`)
}

console.log('— Contraste WCAG 2.2 AA —')
for (const [visionName, matrix] of Object.entries(VISION)) {
  const rows = []
  let bad = 0
  for (const [fg, bg, need, label] of PAIRS) {
    const ratio = contrast(simulate(matrix, color(fg)), simulate(matrix, color(bg)))
    checked += 1
    rows.push({ ratio, need, label, fg, bg })
    if (ratio < need) {
      bad += 1
      fail(
        `${visionName} · ${label} · ${fg} sur ${bg} = ${ratio.toFixed(2)}:1 (exigé ${need}:1)`,
      )
    }
  }
  const worst = rows.reduce((a, b) => (a.ratio < b.ratio ? a : b))
  console.log(
    `  ${bad === 0 ? '✔' : '✖'} ${visionName} : ${rows.length - bad}/${rows.length} paires, ` +
      `plus faible ${worst.ratio.toFixed(2)}:1 (${worst.label})`,
  )
}

console.log('— Séparabilité des couleurs sémantiques (ΔE76 CIE Lab) —')
const SEMANTIC_FG = ['--color-success', '--color-warning', '--color-danger', '--color-info']
const SEMANTIC_BG = ['--color-success-bg', '--color-warning-bg', '--color-danger-bg', '--color-info-bg']
const minDelta = (names, matrix) => {
  let min = Infinity
  let pair = ''
  for (let i = 0; i < names.length; i += 1) {
    for (let j = i + 1; j < names.length; j += 1) {
      const d = deltaE(
        simulate(matrix, color(names[i])),
        simulate(matrix, color(names[j])),
      )
      if (d < min) {
        min = d
        pair = `${names[i]} / ${names[j]}`
      }
    }
  }
  return { min, pair }
}
// En vision normale les quatre états doivent être nettement distincts.
// Sous daltonisme les nuances se rapprochent inévitablement : c'est précisément
// pourquoi chaque statut porte aussi un libellé et une icône (WCAG 1.4.1).
for (const [label, names, need] of [
  ['textes sémantiques (vision normale)', SEMANTIC_FG, 25],
  ['fonds sémantiques (vision normale)', SEMANTIC_BG, 10],
]) {
  const { min, pair } = minDelta(names, null)
  checked += 1
  if (min < need) fail(`${label} : ΔE ${min.toFixed(1)} (${pair}) < ${need}`)
  else console.log(`  ✔ ${label} : ΔE min ${min.toFixed(1)} (${pair}) ≥ ${need}`)
}
for (const [visionName, matrix] of Object.entries(CVD)) {
  const fg = minDelta(SEMANTIC_FG, matrix)
  const bg = minDelta(SEMANTIC_BG, matrix)
  console.log(
    `  · ${visionName} : ΔE min textes ${fg.min.toFixed(1)} (${fg.pair}), fonds ${bg.min.toFixed(1)} (${bg.pair})`,
  )
}

console.log('— Variables CSS sans déclaration —')
const defined = new Set(tokens.keys())
const used = new Set()
for (const file of CSS_FILES) {
  const css = readFileSync(join(ROOT, file), 'utf8')
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) used.add(name)
}
const undefinedVars = [...used].filter((name) => !defined.has(name)).sort()
checked += 1
if (undefinedVars.length > 0) {
  fail(`utilisées mais non déclarées : ${undefinedVars.join(', ')}`)
} else {
  console.log(`  ✔ ${used.size} variables utilisées, toutes déclarées`)
}

console.log(`\n${checked - failed}/${checked} contrôles réussis.`)
if (failed > 0) {
  console.error(`${failed} échec(s) d'accessibilité couleur.`)
  process.exit(1)
}
