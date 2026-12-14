import { Icon } from '../../ui/Icon'

const VALUES = [
  { icon: 'sparkles', text: 'Réduisons\nle gaspillage alimentaire' },
  { icon: 'home', text: 'Soutenons les\ncommerçants locaux' },
  { icon: 'heart', text: 'Aidons ceux qui\nen ont besoin' },
  { icon: 'globe', text: 'Pour une île\nplus durable' },
] as const

/** Bandeau des quatre engagements, séparés par des filets verticaux. */
export function HomeValues() {
  return (
    <ul className="home-values frame" aria-label="Nos engagements">
      {VALUES.map((value) => (
        <li key={value.icon}>
          <Icon name={value.icon} />
          <span>{value.text}</span>
        </li>
      ))}
    </ul>
  )
}
