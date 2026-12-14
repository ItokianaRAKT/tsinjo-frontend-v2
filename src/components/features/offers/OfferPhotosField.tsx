import { MAX_OFFER_IMAGES, OFFER_IMAGE_TYPES } from '../../../services/uploads.service'
import { Icon } from '../../ui/Icon'

// shortcut: les URLs des photos encore choisies à la fermeture de la modale ne sont pas révoquées (≤ 5 blobs), à nettoyer si l'écran devient long-vivant.
const previewUrls = new WeakMap<File, string>()
const urlOf = (file: File): string => {
  const cached = previewUrls.get(file)
  if (cached !== undefined) return cached
  const url = URL.createObjectURL(file)
  previewUrls.set(file, url)
  return url
}

interface OfferPhotosFieldProps {
  files: File[]
  onChange: (files: File[]) => void
  error?: string
}

/** Dépôt de photos + vignettes supprimables (la première devient la photo principale). */
export function OfferPhotosField({ files, onChange, error }: OfferPhotosFieldProps) {
  const add = (picked: File[]): void => onChange([...files, ...picked].slice(0, MAX_OFFER_IMAGES))
  const remove = (index: number): void => {
    URL.revokeObjectURL(urlOf(files[index]))
    previewUrls.delete(files[index])
    onChange(files.filter((_, position) => position !== index))
  }

  return (
    <div className="publish-photos">
      <label
        className="publish-dropzone"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          add(Array.from(event.dataTransfer.files))
        }}
      >
        <input
          type="file"
          multiple
          accept={OFFER_IMAGE_TYPES.join(',')}
          aria-invalid={error !== undefined}
          onChange={(event) => {
            add(Array.from(event.target.files ?? []))
            event.target.value = ''
          }}
        />
        <Icon name="camera" />
        <span>
          <strong>Ajouter des photos</strong>
          <small>JPG, PNG, WebP · max 5 Mo · {MAX_OFFER_IMAGES} photos</small>
        </span>
      </label>
      {files.map((file, index) => (
        <figure className="publish-thumb" key={urlOf(file)}>
          <img src={urlOf(file)} alt={`Photo ${index + 1}${index === 0 ? ' (principale)' : ''}`} />
          <button
            type="button"
            aria-label={`Retirer la photo ${index + 1}`}
            onClick={() => remove(index)}
          >
            <Icon name="x" />
          </button>
        </figure>
      ))}
      {error !== undefined && (
        <p role="alert" className="publish-error">
          {error}
        </p>
      )}
    </div>
  )
}
