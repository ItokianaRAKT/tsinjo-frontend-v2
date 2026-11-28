import { useEffect, useRef } from 'react'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { formatAr } from '../../lib/format'
import { mainImageOf, type Offer } from '../../schemas/offer.schema'

const ANTANANARIVO: L.LatLngExpression = [-18.8792, 47.5079]

/** Pin dessiné en CSS : aucune image d'icône à résoudre par le bundler. */
function pinIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    html: '<span style="display:block;width:18px;height:18px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#1d7a3a;border:2px solid #f6efe1;box-shadow:0 2px 6px rgba(0,0,0,.3)"></span>',
    iconSize: [22, 22],
    iconAnchor: [11, 22],
    popupAnchor: [0, -20],
  })
}

/** Popup : photo principale, titre, prix, badge marchand et lien détail. */
function popupOf(offer: Offer): HTMLElement {
  const root = document.createElement('div')
  root.style.cssText = 'display:grid;gap:4px;min-width:180px'

  const image = mainImageOf(offer)
  if (image !== null) {
    const img = document.createElement('img')
    img.src = image.url
    img.alt = offer.title
    img.loading = 'lazy'
    img.style.cssText = 'width:100%;height:96px;object-fit:cover;border-radius:12px'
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
    badge.style.cssText =
      'justify-self:start;background:#a9cc3b;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:600'
    root.append(badge)
  }

  const link = document.createElement('a')
  link.href = `/offers/${offer.id}`
  link.textContent = 'Voir le détail'
  root.append(link)
  return root
}

/** Carte OpenStreetMap (sans clé API) avec un pin GPS par offre. */
export function OffersMap({ offers }: { offers: readonly Offer[] }) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (container.current === null) return
    const map = L.map(container.current).setView(ANTANANARIVO, 13)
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
    if (offers.length === 0) return

    const bounds = L.latLngBounds([])
    for (const offer of offers) {
      const position = L.latLng(offer.latitude, offer.longitude)
      L.marker(position, { icon: pinIcon(), title: offer.title })
        .bindPopup(popupOf(offer))
        .addTo(markers)
      bounds.extend(position)
    }
    map.fitBounds(bounds.pad(0.2), { maxZoom: 15 })
  }, [offers])

  return (
    <div
      ref={container}
      role="application"
      aria-label="Carte des offres"
      className="h-[65vh] min-h-[24rem] w-full rounded-[2rem_0.6rem_2rem_0.6rem]"
    />
  )
}
