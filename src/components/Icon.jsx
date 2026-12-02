// Line icons, 16 px, drawn with currentColor. Always decorative: the text next to them names the action.
const paths = {
  arrow: <path d="M2.5 8h11m0 0L9 3.5M13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" fill="none" />,
  down: <path d="M8 2v9m0 0 3.5-3.5M8 11 4.5 7.5M3 14h10" stroke="currentColor" strokeWidth="1.6" fill="none" />,
  menu: <path d="M2 4.5h12M2 8h12M2 11.5h12" stroke="currentColor" strokeWidth="1.6" fill="none" />,
  close: <path d="m3.5 3.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.6" fill="none" />,
  play: <path d="M4 2v12l10-6z" fill="currentColor" />,
  stop: <rect x="3" y="3" width="10" height="10" fill="currentColor" />,
}

export function Icon({ name, size = 16 }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  )
}
