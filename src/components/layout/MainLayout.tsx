import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MakeFooter, MakeHeader } from '../figma/MakeUI'

/** Routes qui portent leur propre en-tête et pied de page. */
const SELF_CONTAINED_ROUTES = new Set(['/', '/explorer', '/reservations', '/merchant'])

/**
 * Structure globale : toutes les routes partagent le même canvas Make.
 * Le menu mobile se referme à chaque navigation (remontage par `key`).
 */
export function MainLayout() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  if (SELF_CONTAINED_ROUTES.has(pathname)) {
    return (
      <div className="figma-page">
        <Outlet />
      </div>
    )
  }

  return (
    <div className="figma-page">
      <MakeHeader />
      <main id="app" ref={mainRef} tabIndex={-1} className="secondary-main outline-none">
        <Outlet />
      </main>
      <MakeFooter />
    </div>
  )
}
