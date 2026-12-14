import type { CSSProperties } from 'react'

/**
 * Papicons servis par CDN (aucun asset local) : le SVG est utilisé comme masque
 * pour hériter de `currentColor`, comme les icônes de la maquette.
 */
const CDN = 'https://cdn.jsdelivr.net/gh/PapillonApp/Papicons@master/icons'

const FILES = {
  search: 'search',
  heart: 'heart',
  arrow: 'arrow-right',
  back: 'arrow-left',
  pin: 'map-pin',
  clock: 'clock',
  user: 'user',
  menu: 'menu',
  chev: 'chevron-down',
  x: 'cross',
  check: 'check',
  plus: 'plus',
  minus: 'minus',
  leaf: 'sparkles',
  globe: 'globe',
  sparkles: 'sparkles',
  calendar: 'calendar',
  home: 'home',
  tag: 'gallery',
  gallery: 'gallery',
  camera: 'camera',
  apple: 'apple',
  carrot: 'cutlery',
  bread: 'gallery',
  milk: 'gallery',
  dots: 'list',
  bell: 'bell',
  filter: 'filter',
  bag: 'archive',
  mail: 'mail',
  phone: 'phone',
  lock: 'lock',
  unlock: 'unlock',
  star: 'star',
  'arrow-right': 'arrow-right',
  'arrow-left': 'arrow-left',
  'chevron-down': 'chevron-down',
  'chevron-left': 'chevron-left',
  'chevron-right': 'chevron-right',
  'map-pin': 'map-pin',
} as const

export type IconName = keyof typeof FILES

interface IconProps {
  name: IconName
  /** Classes Tailwind complémentaires (couleur, taille d’affichage…). */
  className?: string
  style?: CSSProperties
}

export function Icon({ name, className = '', style }: IconProps) {
  const mask = `url(${CDN}/${FILES[name]}.svg)`
  return (
    <span
      aria-hidden="true"
      className={`papicon ${className}`}
      style={{ maskImage: mask, WebkitMaskImage: mask, backgroundColor: 'currentColor', ...style }}
    />
  )
}
