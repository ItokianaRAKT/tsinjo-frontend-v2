import { DeleteAccountButton } from '../components/features/DeleteAccountButton'
import { FavoriteOffersList } from '../components/features/FavoriteOffersList'
import { ProfileForm } from '../components/features/ProfileForm'
import { ProfileIdentity } from '../components/features/ProfileIdentity'
import { ProfileStats } from '../components/features/ProfileStats'
import { SessionBar } from '../components/features/auth/SessionBar'
import { PageHead } from '../components/figma/MakeUI'

/** Route `/profile` : identité, impact réel et paniers favoris. */
export function ProfilePage() {
  return (
    <section className="section frame">
      <PageHead
        backTo="/"
        backLabel="Accueil"
        title={
          <>
            Votre identité <em>Tsinjo</em>
          </>
        }
        description="Vos informations, votre impact réel et vos paniers favoris."
      />

      <SessionBar />

      <div className="profile-grid section">
        <div className="stack">
          <div className="panel stack">
            <ProfileIdentity />
            <ProfileForm />
          </div>
          <DeleteAccountButton />
        </div>
        <div className="panel">
          <ProfileStats />
        </div>
      </div>

      <FavoriteOffersList />
    </section>
  )
}
