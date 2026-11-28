import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { z } from 'zod'
import { ApiError } from '../lib/apiError'
import { mapIssues } from '../lib/zodIssues'
import {
  UpdateProfilePayloadSchema,
  type UpdateProfilePayload,
  type User,
} from '../schemas/user.schema'
import { updateProfile } from '../services/users.service'
import { useAuthStore } from '../store/useAuthStore'

/** Valeurs brutes du formulaire « Mon profil ». */
export interface ProfileFormValues {
  fullName: string
  email: string
}

export type ProfileField = keyof ProfileFormValues
export type ProfileFormErrors = Partial<Record<ProfileField | 'form', string>>

export interface ProfileFormState {
  values: ProfileFormValues
  errors: ProfileFormErrors
  saved: boolean
  saving: boolean
  setValue: (field: ProfileField, value: string) => void
  handleSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
}

const fromUser = (user: User | null): ProfileFormValues => ({
  fullName: user?.fullName ?? '',
  email: user?.email ?? '',
})

function fieldOf(issue: z.ZodError['issues'][number]): ProfileField | 'form' {
  const [head] = issue.path
  return head === 'fullName' || head === 'email' ? head : 'form'
}

/** État du formulaire profil, connecté à `PATCH /users/me`. */
export function useProfileForm(): ProfileFormState {
  const user = useAuthStore((state) => state.user)
  const [values, setValues] = useState<ProfileFormValues>(() => fromUser(user))
  const [errors, setErrors] = useState<ProfileFormErrors>({})
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const lastSaved = useRef<User | null>(null)

  useEffect(() => {
    if (lastSaved.current === user) return
    setValues(fromUser(user))
    setErrors({})
    setSaved(false)
  }, [user])

  const setValue = (field: ProfileField, value: string): void => {
    setValues((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => {
      if (previous[field] === undefined) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setSaved(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    setErrors({})
    setSaved(false)

    const parsed = UpdateProfilePayloadSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(mapIssues(parsed.error, fieldOf))
      return
    }

    setSaving(true)
    try {
      const payload: UpdateProfilePayload = parsed.data
      const updated = await updateProfile(payload)
      lastSaved.current = updated
      setSaved(true)
    } catch (error) {
      setErrors({
        form: error instanceof Error ? error.message : 'Enregistrement impossible.',
      })
      if (error instanceof ApiError && error.status === 401) useAuthStore.getState().clearAuth()
    } finally {
      setSaving(false)
    }
  }

  return { values, errors, saved, saving, setValue, handleSubmit }
}
