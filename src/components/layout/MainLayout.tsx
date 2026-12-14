import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MakeFooter, MakeHeader } from '../figma/MakeUI'

/** Structure commune : un seul header et un seul footer ; `bare` les retire (écrans d'authentification plein écran). */
export function MainLayout({ bare = false }: { bare?: boolean }) {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="figma-page">
      {!bare && <MakeHeader />}
      <main id="app" ref={mainRef} tabIndex={-1} className="main-content outline-none">
        <Outlet />
      </main>
      {!bare && <MakeFooter />}
    </div>
  )
}
