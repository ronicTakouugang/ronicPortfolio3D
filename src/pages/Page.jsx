// The page component for a route.
import { Home } from './Home.jsx'
import { CaseStudy } from './CaseStudy.jsx'
import { NotFound } from './NotFound.jsx'

export function Page({ route }) {
  if (route.page === 'home') return <Home route={route} />
  if (route.page === 'work') return <CaseStudy route={route} />
  return <NotFound route={route} />
}
