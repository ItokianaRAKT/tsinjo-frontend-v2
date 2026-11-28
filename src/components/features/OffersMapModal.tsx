import { useEffect, useRef } from 'react'
import type { Offer } from '../../schemas/offer.schema'
import { Icon } from '../ui/Icon'
import { OffersMap } from './OffersMap'

interface OffersMapModalProps {
  offers: readonly Offer[]
  onClose: () => void
}

/** Carte flottante au-dessus du catalogue, avec les pins des offres affichées. */
export function OffersMapModal({ offers, onClose }: OffersMapModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    closeRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div className="map-overlay" onClick={onClose}>
      <div
        className="map-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="map-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header>
          <h2 id="map-title">Les offres sur la carte</h2>
          <button
            ref={closeRef}
            type="button"
            className="map-close"
            aria-label="Fermer la carte"
            onClick={onClose}
          >
            <Icon name="x" />
          </button>
        </header>
        <OffersMap offers={offers} />
      </div>
    </div>
  )
}
