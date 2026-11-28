import { useCallback, useEffect, useRef, useState } from 'react'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const ANTANANARIVO: L.LatLngExpression = [-18.8792, 47.5079]

interface LocationPickerMapProps {
  latitude: number | null
  longitude: number | null
  onChange: (latitude: number, longitude: number) => void
}

/** Pin CSS (aucune image d'icône à résoudre par le bundler). */
function pinIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    html: '<span style="display:block;width:18px;height:18px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#a8431f;border:2px solid #f6efe1;box-shadow:0 2px 6px rgba(0,0,0,.3)"></span>',
    iconSize: [22, 22],
    iconAnchor: [11, 22],
  })
}

/** Mini-carte : clic pour poser le point, ou bouton de géolocalisation. */
export function LocationPickerMap({
  latitude,
  longitude,
  onChange,
}: LocationPickerMapProps) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const onChangeRef = useRef(onChange)
  const [geoError, setGeoError] = useState<string | null>(null)

  const place = useCallback((lat: number, lng: number): void => {
    const map = mapRef.current
    if (map === null) return
    const position = L.latLng(lat, lng)
    if (markerRef.current === null) {
      markerRef.current = L.marker(position, { icon: pinIcon() }).addTo(map)
    } else {
      markerRef.current.setLatLng(position)
    }
    map.panTo(position)
    onChangeRef.current(lat, lng)
  }, [])

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    if (container.current === null) return
    const map = L.map(container.current).setView(ANTANANARIVO, 13)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map)
    map.on('click', (event: L.LeafletMouseEvent) => {
      place(event.latlng.lat, event.latlng.lng)
    })
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [place])

  useEffect(() => {
    const map = mapRef.current
    if (map === null || latitude === null || longitude === null) return
    const position = L.latLng(latitude, longitude)
    if (markerRef.current === null) {
      markerRef.current = L.marker(position, { icon: pinIcon() }).addTo(map)
    } else {
      markerRef.current.setLatLng(position)
    }
    map.setView(position, 15)
  }, [latitude, longitude])

  const locate = (): void => {
    if (!navigator.geolocation) {
      setGeoError('Géolocalisation indisponible sur cet appareil.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoError(null)
        place(position.coords.latitude, position.coords.longitude)
      },
      () => setGeoError('Position introuvable. Cliquez sur la carte pour choisir le point.'),
    )
  }

  return (
    <div className="grid gap-3">
      <div
        ref={container}
        role="application"
        aria-label="Choisir une position sur la carte"
        className="h-[16rem] w-full rounded-[2rem_0.6rem_2rem_0.6rem] sm:h-[20rem]"
      />
      <button
        type="button"
        onClick={locate}
        className="justify-self-start rounded-full border-[1.5px] border-ink px-5 py-2 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
      >
        Utiliser ma position actuelle
      </button>
      {geoError !== null && (
        <p role="alert" className="text-sm font-semibold text-warn">
          {geoError}
        </p>
      )}
    </div>
  )
}
