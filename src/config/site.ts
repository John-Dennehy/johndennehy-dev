/**
 * Site-wide settings that are easy to change by hand.
 *
 * TIP_URL is the one place the tip link lives. johndennehy.dev/tip redirects
 * here (see next.config.ts), and the "Leave a tip" button links to /tip.
 * Leave it empty and /tip returns a 404 and the button is hidden.
 */
export const TIP_URL = 'https://buymeacoffee.com/johndennehy.dev'

/** Canonical address of the live site, used for absolute links, sitemaps and share cards */
export const SITE_URL = 'https://johndennehy.dev'

/** True only for the production deployment, so previews and local runs stay out of search engines */
export const IS_PRODUCTION = process.env.VERCEL_ENV === 'production'

/**
 * Show the blog. While it's false, /blog returns a 404 and it's left out of the
 * menu and the sitemap. Set it to true once there's a first post (issue #40).
 */
export const SHOW_BLOG = false

export const GITHUB_URL = 'https://github.com/john-dennehy'
export const LINKEDIN_URL = 'https://linkedin.com/in/johnfdennehy'

export type Tool = {
	name: string
	url: string
	description: string
}

/** Tools listed under "Tools I've built" on the homepage, in display order. */
export const tools: Tool[] = [
	{
		name: 'Foot In Work',
		url: 'https://footin.work',
		description: 'CVs and applications that get you noticed',
	},
]
