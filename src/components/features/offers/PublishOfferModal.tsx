import visual from '../../../assets/images/offers_publish_crate.jpg'
import type { Shop } from '../../../schemas/merchant.schema'
import { Modal } from '../../ui/Modal'
import { PublishOfferForm } from './PublishOfferForm'

interface PublishOfferModalProps {
  open: boolean
  onClose: () => void
  shop: Shop
  isMerchant: boolean
  onPublished: () => void
}

/** Publication en overlay (REDESIGN §7) : visuel éditorial à gauche, formulaire à droite. */
export function PublishOfferModal({ open, onClose, shop, isMerchant, onPublished }: PublishOfferModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Publier une offre" width="72rem">
      <div className="publish-layout">
        <aside className="publish-aside" aria-hidden="true">
          <img src={visual} alt="" />
          <p className="publish-aside-title">Partager vos produits, soutenir une consommation plus responsable</p>
          <p>Publiez votre offre en quelques étapes et rejoignez notre communauté.</p>
        </aside>
        <div className="publish-main">
          <p className="publish-intro">Remplissez les informations ci-dessous pour mettre votre produit en ligne.</p>
          {open && <PublishOfferForm shop={shop} isMerchant={isMerchant} onPublished={onPublished} />}
        </div>
      </div>
    </Modal>
  )
}
