import type { MetadataRoute } from 'next'
import { IS_PRODUCTION, SITE_URL } from '@/config/site'

export default function robots(): MetadataRoute.Robots {
	// Preview deployments share the production content, so keep them out of search results
	if (!IS_PRODUCTION) {
		return { rules: { userAgent: '*', disallow: '/' } }
	}
	return {
		rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
		sitemap: `${SITE_URL}/sitemap.xml`,
	}
}
