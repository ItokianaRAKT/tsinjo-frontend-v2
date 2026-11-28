import { useEffect, useMemo, type ChangeEvent } from 'react'
import { FormField } from '../ui/FormField'

interface OfferPhotoPickerProps {
  files: File[]
  error?: string
  onChange: (files: File[]) => void
}

/** Sélecteur de 1 à 5 photos avec aperçus et retrait individuel. */
export function OfferPhotoPicker({ files, error, onChange }: OfferPhotoPickerProps) {
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files])

  useEffect(() => {
    return () => {
      for (const url of previews) URL.revokeObjectURL(url)
    }
  }, [previews])

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onChange(Array.from(event.target.files ?? []))
  }

  return (
    <FormField id="offer-images" label="Photos (1 à 5, JPEG/PNG/WebP, 5 Mo max)" error={error}>
      {(control) => (
        <div className="grid gap-3">
          <input
            {...control}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleChange}
            className="w-full text-sm file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:font-semibold file:text-paper"
          />
          {previews.length > 0 && (
            <ul className="flex flex-wrap gap-3">
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`} className="grid justify-items-center gap-1">
                  <img
                    src={previews[index]}
                    alt={`Photo ${index + 1} : ${file.name}`}
                    className="h-20 w-20 rounded-[0.8rem] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onChange(files.filter((_, position) => position !== index))}
                    className="cursor-pointer border-0 bg-transparent text-xs font-semibold text-warn underline"
                  >
                    Retirer
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </FormField>
  )
}
