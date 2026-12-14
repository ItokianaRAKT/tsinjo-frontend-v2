import { useEffect, useRef } from 'react'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { formatAr } from '../../lib/format'
import { mainImageOf, type Offer } from '../../schemas/offer.schema'

const ANTANANARIVO: L.LatLngExpression = [-18.8792, 47.5079]

/** Pin dessiné en CSS : aucune image d'icône à résoudre par le bundler.
 * Les couleurs vivent dans `system.css` (`.map-pin`), pas en dur ici. */
function pinIcon(active = false): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<span class="map-pin${active ? ' map-pin--active' : ''}"></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 22],
    popupAnchor: [0, -20],
  })
}

/** Popup : photo principale, titre, prix, badge marchand et lien détail. */
function popupOf(offer: Offer): HTMLElement {
  const root = document.createElement('div')
  root.className = 'map-popup'

  const image = mainImageOf(offer)
  if (image !== null) {
    const img = document.createElement('img')
    img.src = image.url
    img.alt = offer.title
    img.loading = 'lazy'
    root.append(img)
  }

  const title = document.createElement('strong')
  title.textContent = offer.title
  const price = document.createElement('span')
  price.textContent = offer.price === 0 ? 'Gratuit' : formatAr(offer.price)
  root.append(title, price)

  if (offer.merchant !== null && offer.discountPercentage !== null) {
    const badge = document.createElement('span')
    badge.textContent = `-${offer.discountPercentage}%`
    badge.className = 'map-popup-badge'
    root.append(badge)
  }

  const link = document.createElement('a')
  link.href = `/offers/${offer.id}`
  link.textContent = 'Voir le détail'
  root.append(link)
  return root
}

interface OffersMapProps {
  offers: readonly Offer[]
  /** Offre mise en avant (survol ou clic dans la liste) : pin actif + popup. */
  selectedId?: string | null
  onSelect?: (id: string) => void
  className?: string
}

/** Carte OpenStreetMap (sans clé API) avec un pin GPS par offre, synchronisée avec la liste. */
export function OffersMap({ offers, selectedId = null, onSelect, className = '' }: OffersMapProps) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)
  const byIdRef = useRef(new Map<string, L.Marker>())
  const onSelectRef = useRef(onSelect)
  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    if (container.current === null) return
    const map = L.map(container.current, { scrollWheelZoom: false }).setView(ANTANANARIVO, 13)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map)
    const markers = L.layerGroup().addTo(map)
    mapRef.current = map
    markersRef.current = markers
    return () => {
      map.remove()
      mapRef.current = null
      markersRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const markers = markersRef.current
    if (map === null || markers === null) return
    markers.clearLayers()
    byIdRef.current.clear()
    if (offers.length === 0) return

    const bounds = L.latLngBounds([])
    for (const offer of offers) {
      const position = L.latLng(offer.latitude, offer.longitude)
      const marker = L.marker(position, { icon: pinIcon(), title: offer.title })
        .bindPopup(popupOf(offer))
        .on('click', () => onSelectRef.current?.(offer.id))
        .addTo(markers)
      byIdRef.current.set(offer.id, marker)
      bounds.extend(position)
    }
    map.fitBounds(bounds.pad(0.2), { maxZoom: 15 })
  }, [offers])

  useEffect(() => {
    for (const [id, marker] of byIdRef.current) {
      marker.setIcon(pinIcon(id === selectedId))
      marker.setZIndexOffset(id === selectedId ? 1000 : 0)
    }
    if (selectedId !== null) byIdRef.current.get(selectedId)?.openPopup()
  }, [selectedId, offers])

  return (
    <div
      ref={container}
      role="application"
      aria-label="Carte des offres"
      className={className || 'h-[65vh] min-h-[24rem] w-full rounded-[2rem_0.6rem_2rem_0.6rem]'}
    />
  )
}
