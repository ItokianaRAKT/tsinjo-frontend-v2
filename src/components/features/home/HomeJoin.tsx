import baobabPhoto from '../../../assets/images/home_join_baobab.jpg'
import { useAuthStore } from '../../../store'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'

/** Appel à rejoindre la communauté ; un membre connecté est invité à publier. */
export function HomeJoin() {
  const loggedIn = useAuthStore((state) => state.user !== null)
  return (
    <section className="home-join frame" aria-labelledby="home-join-title">
      <img src={baobabPhoto} alt="" className="home-join-photo" />
      <div className="home-join-copy">
        <h2 id="home-join-title">Rejoignez une communauté engagée et solidaire.</h2>
        <p>Ensemble, luttons contre le gaspillage alimentaire à Madagascar.</p>
      </div>
      <Button to={loggedIn ? '/merchant' : '/register'} variant="outline" className="home-join-cta">
        <span>{loggedIn ? 'Publier une offre' : 'Créer un compte'}</span> <Icon name="arrow" />
      </Button>
    </section>
  )
}
