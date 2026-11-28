import { Link } from 'react-router-dom'
import { LeafMark, PageHead } from '../components/figma/MakeUI'

/** Route `*` : adresse inconnue. */
export function NotFoundPage() {
  return (
    <section className="section frame">
      <PageHead
        backTo="/"
        backLabel="Accueil"
        title={
          <>
            404 <em>introuvable</em>
          </>
        }
        description="Cette adresse ne correspond à aucune page de Tsinjo."
      />
      <div className="panel stack">
        <p className="text-[15px] font-semibold">
          <LeafMark /> La page que vous cherchez a peut-être été déplacée.
        </p>
        <Link className="button" to="/explorer">
          Retourner explorer →
        </Link>
      </div>
    </section>
  )
}
