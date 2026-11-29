import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import type React from 'react'
import { SITE_URL } from '@/config/site'
import { HOME_METADATA, pageMetadata } from '@/lib/metadata'
import { inter, notoSerif } from '../fonts'
import './styles.css'
import Footer from './components/Footer'
import Navigation from './components/Navigation'

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	...pageMetadata(HOME_METADATA),
}

export default async function RootLayout(props: { children: React.ReactNode }) {
	const { children } = props

	return (
		<html lang="en" className={`${inter.variable} ${notoSerif.variable}`}>
			<body
				className={`${inter.className} flex flex-col min-h-screen antialiased bg-background text-foreground`}
			>
				<Analytics />

				{/* Page content */}
				<div className="relative z-10 flex flex-col min-h-screen">
					<Navigation />
					<main className="flex-1 pt-16">{children}</main>
					<Footer />
				</div>
			</body>
		</html>
	)
}
