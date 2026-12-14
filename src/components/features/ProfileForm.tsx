import { useProfileForm, type ProfileField } from '../../hooks/useProfileForm'
import { Icon } from '../ui/Icon'
import { TextField } from '../ui/FormControls'

const SUBMIT_CLASS =
  'inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-ink px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-leaf disabled:cursor-not-allowed disabled:opacity-60'

/** Formulaire « Mon profil » connecté à `PATCH /users/me`. */
export function ProfileForm() {
  const { values, errors, saved, saving, setValue, handleSubmit } = useProfileForm()
  const pick = (field: ProfileField) => (value: string): void => setValue(field, value)

  return (
    <form id="profile-form" noValidate onSubmit={handleSubmit}>
      <h2 className="text-h2">Vos informations</h2>
      <span aria-hidden="true" className="mt-3 mb-6 block h-[3px] w-10 bg-lime" />

      <TextField
        id="profile-fullName"
        label="Nom complet"
        value={values.fullName}
        error={errors.fullName}
        maxLength={100}
        autoComplete="name"
        onChange={pick('fullName')}
      />
      <TextField
        id="profile-email"
        label="E-mail"
        type="email"
        value={values.email}
        error={errors.email}
        autoComplete="email"
        placeholder="Laissez vide pour retirer votre e-mail"
        onChange={pick('email')}
      />

      {errors.form !== undefined && (
        <p role="alert" className="mb-4 font-semibold text-danger">
          {errors.form}
        </p>
      )}

      {saved && (
        <p
          role="status"
          className="mb-4 flex items-center gap-2 rounded-[2rem_0.6rem_2rem_0.6rem] bg-paper-2 px-5 py-4 font-semibold"
        >
          <Icon name="check" className="text-leaf" />
          Profil enregistré.
        </p>
      )}

      <button type="submit" disabled={saving} className={SUBMIT_CLASS}>
        {saving ? 'Enregistrement…' : 'Enregistrer'}
      </button>
    </form>
  )
}
