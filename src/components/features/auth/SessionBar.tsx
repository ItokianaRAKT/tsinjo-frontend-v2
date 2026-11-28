import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../../store/useAuthStore'

/** Bandeau de session affiché en tête de `/profile` : identité et déconnexion. */
export function SessionBar() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  if (user === null) {
    return (
      <p className="mt-8 rounded-[0.6rem] bg-paper-2 px-5 py-4 text-ink-2">
        Vous n’êtes pas connecté.{' '}
        <Link to="/login" className="font-semibold text-leaf">
          Se connecter
        </Link>
      </p>
    )
  }

  const handleLogout = async (): Promise<void> => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[0.6rem] bg-paper-2 px-5 py-4">
      <p>
        Connecté en tant que <strong>{user.fullName}</strong> · {user.role}
      </p>
      <button
        type="button"
        onClick={handleLogout}
        className="cursor-pointer rounded-full border-0 bg-ink px-5 py-2.5 font-semibold text-paper transition-colors hover:bg-leaf"
      >
        Se déconnecter
      </button>
    </div>
  )
}
