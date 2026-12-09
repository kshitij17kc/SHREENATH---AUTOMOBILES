import { NotFoundContent } from '@/components/page/NotFoundContent'
import { getSiteSettings } from '@/lib/queries'

/** Shown for notFound() inside the site (e.g. an unknown /services/slug), inside the normal layout. */
export default async function NotFound() {
  const settings = await getSiteSettings()
  return <NotFoundContent phone={settings.phonePrimary} />
}
