// Button: primary (orange fill), secondary (outlined) or ghost (text only). Renders a link when it
// has an href, a <button> otherwise.
import { Icon } from './Icon.jsx'

export function Button({ href, variant = 'primary', icon, iconFirst = false, className = '', children, ...rest }) {
  const cls = `btn btn-${variant}${className ? ` ${className}` : ''}`
  const inner = (
    <>
      {iconFirst && icon && <Icon name={icon} />}
      {children}
      {!iconFirst && icon && <Icon name={icon} />}
    </>
  )
  if (href)
    return (
      <a className={cls} href={href} {...rest}>
        {inner}
      </a>
    )
  return (
    <button className={cls} type="button" {...rest}>
      {inner}
    </button>
  )
}
