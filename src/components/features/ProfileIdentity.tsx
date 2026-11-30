import { useAuthStore } from '../../store/useAuthStore'

/** Identité du compte connecté, servie par `GET /users/me`. */
export function ProfileIdentity() {
  const user = useAuthStore((state) => state.user)

  return (
    <div className="grid justify-items-start gap-4">
      <div
        aria-hidden="true"
        className="grid h-36 w-36 place-items-center rounded-[38%_62%_30%_70%_/_55%_40%_60%_45%] bg-[var(--blush)] font-serif text-[3.5rem] font-bold text-[var(--wine)]"
      >
        {(user?.fullName.charAt(0) ?? 'T').toUpperCase()}
      </div>
      <p className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-[var(--wine)]">
        {user?.role ?? 'VISITEUR'} ·{' '}
        {user?.isPhoneVerified === true ? 'téléphone vérifié' : 'téléphone non vérifié'}
      </p>
      <h2 className="text-[clamp(2.4rem,6vw,4rem)]">{user?.fullName ?? 'Invité'}</h2>
      <p className="max-w-[32ch] text-ink-2">{user?.email ?? user?.phone ?? ''}</p>
    </div>
  )
}
