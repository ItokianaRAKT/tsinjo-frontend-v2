import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuthStore } from '../../store'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

/** Marque feuille commune aux écrans issus de la maquette Figma Make. */
export function LeafMark() {
  return (
    <span className="leaf-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  )
}

export function MakeLogo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      to="/"
      className={`logo ${inverse ? 'logo--inverse' : ''}`}
      aria-label="Tsinjo, accueil"
    >
      <span>t</span>sinjo
      <LeafMark />
    </Link>
  )
}

interface ArrowButtonProps {
  children: ReactNode
  outline?: boolean
  onClick?: () => void
}

export function ArrowButton({ children, outline = false, onClick }: ArrowButtonProps) {
  return (
    <button type="button" className={`button ${outline ? 'button--outline' : ''}`} onClick={onClick}>
      <span>{children}</span>
      <Icon name="arrow" />
    </button>
  )
}

export function PhotoPlaceholder({
  label,
  variant = '',
  image,
}: {
  label: string
  variant?: string
  image?: string
}) {
  if (image !== undefined) {
    return <img className={`photo-placeholder ${variant}`} src={image} alt={label} />
  }
  return <div className={`photo-placeholder ${variant}`} role="img" aria-label={label} />
}

export function ProfileAvatar() {
  const loggedIn = useAuthStore((state) => state.user !== null)
  return (
    <Link
      to={loggedIn ? '/profile' : '/login'}
      className="profile-avatar"
      aria-label={loggedIn ? 'Ouvrir mon profil' : 'Se connecter'}
    >
      {loggedIn ? (
        <img src="/assets/profile-avatar.jpg" alt="Profil utilisateur" />
      ) : (
        <Icon name="user" className="profile-icon" />
      )}
    </Link>
  )
}

/** Navigation canonique — définie par REDESIGN.md §5 et validée par l'utilisateur. */
const NAV_ITEMS: readonly { to: string; label: string; end?: boolean }[] = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/explorer', label: 'Explorer' },
  { to: '/reservations', label: 'Mes réservations' },
  { to: '/merchant', label: 'Mes offres' },
  { to: '/profile', label: 'Profile' },
]

const navClass = ({ isActive }: { isActive: boolean }): string => (isActive ? 'nav-active' : '')

/** Barre d'onglets fixe en bas d'écran, sous 760px. */
export function MobileTabBar() {
  const tabClass = ({ isActive }: { isActive: boolean }) =>
    `mobile-tab ${isActive ? 'mobile-tab--active' : ''}`
  return (
    <nav className="mobile-tabbar" aria-label="Navigation mobile">
      <NavLink to="/explorer" className={tabClass}>
        <Icon name="search" /> Explorer
      </NavLink>
      <NavLink to="/reservations" className={tabClass}>
        <Icon name="calendar" /> Mes réservations
      </NavLink>
      <NavLink to="/merchant" className={tabClass}>
        <Icon name="bag" /> Mes offres
      </NavLink>
    </nav>
  )
}

function HeaderAuthActions() {
  const user = useAuthStore((state) => state.user)
  if (user !== null) {
    return (
      <Button to="/profile" variant="outline">
        Mon profil
      </Button>
    )
  }
  return (
    <>
      <Button to="/login" variant="outline">
        Se connecter
      </Button>
      <Button to="/register">S’inscrire</Button>
    </>
  )
}

export function MakeHeader({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const loggedIn = useAuthStore((state) => state.user !== null)

  // Le panneau se referme à l'appui sur Échap ; la navigation depuis le
  // panneau le referme via `onNavigate`.
  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])

  return (
    <>
      <header className={`header ${className}`}>
        <div className="header-inner">
          <span onClick={() => setOpen(false)}>
            <MakeLogo />
          </span>
          <nav aria-label="Navigation principale">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <Link to="/explorer" className="header-search" aria-label="Rechercher une offre">
              <Icon name="search" />
            </Link>
            {loggedIn ? (
              <ProfileAvatar />
            ) : (
              <span className="header-auth">
                <Button to="/login" variant="outline">
                  Se connecter
                </Button>
                <Button to="/register">S’inscrire</Button>
              </span>
            )}
            <button
              type="button"
              className="burger"
              aria-expanded={open}
              aria-controls="nav-overlay"
              aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
              onClick={() => setOpen((isOpen) => !isOpen)}
            >
              <Icon name={open ? 'x' : 'menu'} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="nav-overlay" id="nav-overlay">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <div className="nav-overlay-auth" onClick={() => setOpen(false)}>
            <HeaderAuthActions />
          </div>
        </div>
      )}
      <MobileTabBar />
    </>
  )
}

interface PageHeadProps {
  backTo: string
  backLabel: string
  title: ReactNode
  description?: string
  children?: ReactNode
}

/** En-tête des écrans secondaires, dans le même langage que les quatre écrans Make. */
export function PageHead({ backTo, backLabel, title, description, children }: PageHeadProps) {
  return (
    <header className="page-head frame">
      <Link className="back-link" to={backTo}>
        <Icon name="back" /> {backLabel}
      </Link>
      <h1>
        {title} <LeafMark />
      </h1>
      {description !== undefined && <p>{description}</p>}
      {children}
    </header>
  )
}

export function MakeFooter() {
  return (
    <footer>
      <div className="footer-main frame">
        <div className="footer-brand">
          <MakeLogo inverse />
          <p>
            Moins de gaspillage,
            <br />
            plus de partage.
          </p>
        </div>
        <nav aria-label="Navigation du pied de page" className="footer-nav">
          {NAV_ITEMS.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="legal frame">
        <span>© 2026 Tsinjo. Tous droits réservés.</span>
        <span>Mentions légales | Politique de confidentialité | Conditions d’utilisation</span>
        <span>Antananarivo · Madagascar</span>
      </div>
    </footer>
  )
}
