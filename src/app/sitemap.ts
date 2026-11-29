import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/config/site'
import { getPublishedProjects } from '@/lib/projects'

// Read projects at request time: the database isn't reachable from every build
export const dynamic = 'force-dynamic'

// /blog is left out while it's a placeholder (see issue #40)
const STATIC_PATHS = ['/', '/projects', '/cv', '/contact']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const projects = await getPublishedProjects({ limit: 1000 })
	return [
		...STATIC_PATHS.map((path) => ({ url: `${SITE_URL}${path === '/' ? '' : path}` })),
		...projects.map((project) => ({ url: `${SITE_URL}/projects/${project.slug}` })),
	]
}
