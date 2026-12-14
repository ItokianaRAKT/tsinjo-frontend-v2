import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger'

interface ButtonBaseProps {
  children: ReactNode
  variant?: ButtonVariant
  className?: string
  disabled?: boolean
  'aria-label'?: string
}

interface ButtonElementProps extends ButtonBaseProps {
  to?: undefined
  type?: 'button' | 'submit'
  onClick?: () => void
}

interface ButtonLinkProps extends ButtonBaseProps {
  to: string
  type?: undefined
  onClick?: undefined
}

export type ButtonProps = ButtonElementProps | ButtonLinkProps

const classes = (variant: ButtonVariant, className: string): string =>
  ['button', variant === 'primary' ? '' : `button--${variant}`, className]
    .filter((part) => part !== '')
    .join(' ')

/**
 * Primitif de bouton unique du design system : `<Link>` dès que `to` est
 * fourni, `<button>` sinon — même rendu dans les deux cas.
 */
export function Button({
  children,
  variant = 'primary',
  className = '',
  disabled = false,
  to,
  type = 'button',
  onClick,
  ...aria
}: ButtonProps) {
  const classList = classes(variant, className)

  if (to !== undefined) {
    return (
      <Link to={to} className={classList} aria-label={aria['aria-label']}>
        {children}
      </Link>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classList}
      aria-label={aria['aria-label']}
    >
      {children}
    </button>
  )
}
