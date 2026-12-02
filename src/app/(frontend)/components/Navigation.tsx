'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { SHOW_BLOG } from '@/config/site'

const navLinks = [
	{ href: '/', label: 'Home' },
	{ href: '/#about', label: 'About' },
	{ href: '/projects', label: 'Projects' },
	...(SHOW_BLOG ? [{ href: '/blog', label: 'Blog' }] : []),
	{ href: '/contact', label: 'Contact Me' },
]

export default function Navigation() {
	const [scrolled, setScrolled] = useState(false)
	const [mobileOpen, setMobileOpen] = useState(false)
	const pathname = usePathname()
	const toggleRef = useRef<HTMLButtonElement>(null)
	const menuRef = useRef<HTMLDivElement>(null)

	const isActive = (href: string) => {
		if (href === '/') return pathname === '/'
		if (href.startsWith('/#')) return false
		return pathname.startsWith(href)
	}

	useEffect(() => {
		const handleScroll = () => setScrolled(window.scrollY > 20)
		window.addEventListener('scroll', handleScroll, { passive: true })
		return () => window.removeEventListener('scroll', handleScroll)
	}, [])

	// While the phone menu is open: hold the page still, move focus into the menu and
	// keep Tab inside it, let Escape close it, then hand focus back to the menu button
	useEffect(() => {
		if (!mobileOpen) return
		const root = document.documentElement
		const previousOverflow = root.style.overflow
		root.style.overflow = 'hidden'

		const focusable = () => [
			toggleRef.current,
			...Array.from(menuRef.current?.querySelectorAll<HTMLElement>('a[href]') ?? []),
		]
		focusable()[1]?.focus()

		const handleKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setMobileOpen(false)
				return
			}
			if (event.key !== 'Tab') return
			const items = focusable().filter((el): el is HTMLElement => el !== null)
			const first = items[0]
			const last = items[items.length - 1]
			const active = document.activeElement
			if (!items.includes(active as HTMLElement)) {
				event.preventDefault()
				first?.focus()
			} else if (event.shiftKey && active === first) {
				event.preventDefault()
				last?.focus()
			} else if (!event.shiftKey && active === last) {
				event.preventDefault()
				first?.focus()
			}
		}
		window.addEventListener('keydown', handleKey)
		return () => {
			root.style.overflow = previousOverflow
			window.removeEventListener('keydown', handleKey)
			toggleRef.current?.focus()
		}
	}, [mobileOpen])

	return (
		<nav
			className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
				mobileOpen
					? 'bg-background border-b border-border'
					: scrolled
						? 'bg-background/95 border-b border-border'
						: 'bg-transparent'
			}`}
		>
			<div className="mx-auto max-w-7xl px-6 md:px-12">
				<div className="flex h-16 items-center justify-between">
					{/* Logo / Name */}
					<Link
						href="/"
						className="text-xs font-bold uppercase tracking-widest text-foreground underline-offset-4 hover:underline"
					>
						johndennehy.dev
					</Link>

					{/* Desktop nav links */}
					<div className="hidden md:flex items-center gap-8">
						{navLinks.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								aria-current={isActive(link.href) ? 'page' : undefined}
								className={`text-sm font-bold transition-colors uppercase tracking-widest ${
									isActive(link.href)
										? 'text-foreground underline decoration-2 underline-offset-8'
										: 'text-muted-foreground hover:text-foreground'
								}`}
							>
								{link.label}
							</Link>
						))}
					</div>

					{/* Mobile hamburger */}
					<button
						ref={toggleRef}
						type="button"
						onClick={() => setMobileOpen(!mobileOpen)}
						className="md:hidden flex flex-col gap-1.5 p-2 text-foreground"
						aria-label="Toggle menu"
						aria-expanded={mobileOpen}
						aria-controls="mobile-menu"
					>
						<span
							className={`block h-0.5 w-5 bg-current transition-all duration-300 ${
								mobileOpen ? 'translate-y-2 rotate-45' : ''
							}`}
						/>
						<span
							className={`block h-0.5 w-5 bg-current transition-all duration-300 ${
								mobileOpen ? 'opacity-0' : ''
							}`}
						/>
						<span
							className={`block h-0.5 w-5 bg-current transition-all duration-300 ${
								mobileOpen ? '-translate-y-2 -rotate-45' : ''
							}`}
						/>
					</button>
				</div>
			</div>

			{/* Mobile menu */}
			<div
				id="mobile-menu"
				ref={menuRef}
				inert={!mobileOpen}
				className={`md:hidden overflow-hidden transition-all duration-300 ${
					mobileOpen ? 'max-h-64 opacity-100 border-b border-border' : 'max-h-0 opacity-0'
				}`}
			>
				<div className="bg-background px-6 py-4 space-y-3">
					{navLinks.map((link) => (
						<Link
							key={link.href}
							href={link.href}
							onClick={() => setMobileOpen(false)}
							aria-current={isActive(link.href) ? 'page' : undefined}
							className={`block text-sm font-bold uppercase tracking-widest transition-colors py-1 ${
								isActive(link.href)
									? 'text-foreground underline decoration-2 underline-offset-8'
									: 'text-muted-foreground hover:text-foreground'
							}`}
						>
							{link.label}
						</Link>
					))}
				</div>
			</div>

			{/* Tinted backdrop under the open phone menu; tapping it closes the menu */}
			{mobileOpen && (
				<button
					type="button"
					tabIndex={-1}
					aria-label="Close menu"
					onClick={() => setMobileOpen(false)}
					className="md:hidden fixed inset-x-0 top-16 bottom-0 -z-10 bg-foreground/30 backdrop-blur-sm animate-fade-in"
				/>
			)}
		</nav>
	)
}
