// 404 page: the path that was asked for, read from the address bar once the page is in the browser.
import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const getPath = () => window.location.pathname

export default function RequestedPath({ fallback }) {
  const path = useSyncExternalStore(subscribe, getPath, () => fallback)
  return <span className="nf-path">{path}</span>
}
