import type { MetadataRoute } from 'next'
import { SHOW_BLOG, SITE_URL } from '@/config/site'
import { getPublishedProjects } from '@/lib/projects'

// Read projects at request time: the database isn't reachable from every build
export const dynamic = 'force-dynamic'

// /blog is listed only while SHOW_BLOG is on (see issue #40)
const STATIC_PATHS = ['/', '/projects', '/cv', ...(SHOW_BLOG ? ['/blog'] : []), '/contact']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const projects = await getPublishedProjects({ limit: 1000 })
	return [
		...STATIC_PATHS.map((path) => ({ url: `${SITE_URL}${path === '/' ? '' : path}` })),
		...projects.map((project) => ({ url: `${SITE_URL}/projects/${project.slug}` })),
	]
}
