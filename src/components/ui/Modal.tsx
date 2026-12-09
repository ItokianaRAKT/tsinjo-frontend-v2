import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** Largeur maximale du panneau (défaut : 34rem). */
  width?: string
}

/**
 * Primitif d'overlay : `<dialog>` natif (Échap et focus gérés par le
 * navigateur), fermé par le clic sur le fond ou la croix.
 */
export function Modal({ open, onClose, title, children, width }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(
    () => () => {
      if (dialogRef.current?.open === true) dialogRef.current.close()
    },
    [],
  )

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      style={width === undefined ? undefined : { width: `min(${width}, 92vw)` }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
      className="modal"
    >
      <div className="modal-panel">
        <header className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="modal-close" aria-label="Fermer" onClick={onClose}>
            <Icon name="x" />
          </button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </dialog>
  )
}
