import type { Metadata } from 'next'

/** Homepage title and description, also the defaults for any page that sets none */
export const HOME_METADATA = {
	title: 'John Dennehy — Software Engineer',
	description:
		'John Dennehy — frontend and full-stack developer based in London. Portfolio, projects, and a bit about the journey from financial services to code.',
}

/**
 * Site-wide share card (1200×630). Set explicitly rather than via an
 * opengraph-image file, because a page's own openGraph replaces file-based images.
 */
const DEFAULT_SHARE_IMAGE = {
	url: '/images/og-default.png',
	width: 1200,
	height: 630,
	alt: 'John Dennehy, frontend and full-stack developer in London',
}

type PageMetadataInput = {
	title: string
	description: string
	/**
	 * Path on the canonical site, e.g. '/projects'. Leave it out in layouts, so
	 * pages that don't set their own never inherit someone else's canonical link.
	 */
	path?: string
	/** Share image for this page; defaults to the site-wide card */
	image?: { url: string; alt: string } | null
}

/**
 * Title, description, canonical link and share-card fields for one page.
 * Next.js replaces (not merges) a parent's openGraph object, so each page sets
 * the shared fields again here rather than inheriting the homepage's title.
 */
export function pageMetadata({ title, description, path, image }: PageMetadataInput): Metadata {
	const images = [image ?? DEFAULT_SHARE_IMAGE]
	return {
		title,
		description,
		...(path && { alternates: { canonical: path } }),
		openGraph: {
			type: 'website',
			siteName: 'John Dennehy',
			locale: 'en_GB',
			...(path && { url: path }),
			title,
			description,
			images,
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			images,
		},
	}
}
