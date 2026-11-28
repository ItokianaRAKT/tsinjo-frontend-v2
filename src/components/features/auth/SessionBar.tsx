import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../../store/useAuthStore'

/** Bandeau de session affiché en tête de `/profile` : identité et déconnexion. */
export function SessionBar() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  if (user === null) {
    return (
      <p className="notice">
        Vous n’êtes pas connecté.{' '}
        <Link to="/login" className="all-link">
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
    <div className="notice stack">
      <p>
        Connecté en tant que <strong>{user.fullName}</strong> · {user.role}
      </p>
      <button type="button" className="button" onClick={handleLogout}>
        Se déconnecter →
      </button>
    </div>
  )
}
