import { expect, test } from '@playwright/test'
import { SHOW_BLOG } from '../../src/config/site'
import {
	approvedFeedback,
	cleanupSmokeContent,
	contactSender,
	draftProject,
	pendingFeedback,
	seedSmokeContent,
	smokeEducation,
	smokeJob,
	smokeProject,
} from '../helpers/seedContent'

const pages = [
	{ path: '/', title: 'John Dennehy — Software Engineer', heading: /Crafting/ },
	{ path: '/projects', title: 'Projects — John Dennehy', heading: 'Projects' },
	{ path: '/cv', title: 'CV — John Dennehy', heading: 'CV' },
	...(SHOW_BLOG ? [{ path: '/blog', title: 'Blog — John Dennehy', heading: 'Blog' }] : []),
	{ path: '/contact', title: 'Contact — John Dennehy', heading: 'Get in Touch' },
]

test.describe('Frontend smoke', () => {
	test.beforeAll(seedSmokeContent)
	test.afterAll(cleanupSmokeContent)

	for (const { path, title, heading } of pages) {
		test(`${path} renders`, async ({ page }) => {
			const response = await page.goto(path)
			expect(response?.status()).toBe(200)
			await expect(page).toHaveTitle(title)
			await expect(page.locator('h1').first()).toHaveText(heading)
		})
	}

	test('the blog is hidden from the menu and returns 404 while SHOW_BLOG is off', async ({
		page,
	}) => {
		test.skip(SHOW_BLOG, 'the blog is switched on')
		await page.goto('/')
		await expect(page.getByRole('link', { name: 'Blog', exact: true })).toHaveCount(0)
		const response = await page.goto('/blog')
		expect(response?.status()).toBe(404)
	})

	test('the phone menu opens over a backdrop that closes it', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/')
		const toggle = page.getByRole('button', { name: 'Toggle menu' })
		await toggle.click()
		await expect(toggle).toHaveAttribute('aria-expanded', 'true')
		await page.getByRole('button', { name: 'Close menu' }).click({ position: { x: 20, y: 600 } })
		await expect(toggle).toHaveAttribute('aria-expanded', 'false')
		await toggle.click()
		const menuLinks = page.locator('#mobile-menu a')
		await expect(menuLinks.first()).toBeFocused()
		await menuLinks.last().focus()
		await page.keyboard.press('Tab')
		await expect(toggle).toBeFocused()
		await page.keyboard.press('Escape')
		await expect(toggle).toHaveAttribute('aria-expanded', 'false')
		await expect(toggle).toBeFocused()
	})

	test('unknown routes return the 404 page', async ({ page }) => {
		const response = await page.goto('/this-page-does-not-exist')
		expect(response?.status()).toBe(404)
		await expect(page).toHaveTitle('404 — Page Not Found')
	})

	test('projects list links to a project page showing only approved feedback', async ({ page }) => {
		await page.goto('/projects')
		await page
			.getByRole('link', { name: new RegExp(smokeProject.title) })
			.first()
			.click()

		await expect(page).toHaveURL(`/projects/${smokeProject.slug}`)
		await expect(page.locator('h1').first()).toHaveText(smokeProject.title)
		await expect(page.getByText('In progress', { exact: true })).toBeVisible()
		await expect(page.getByText(approvedFeedback.message)).toBeVisible()
		await expect(page.getByText(pendingFeedback.message)).toHaveCount(0)
		await expect(page.getByRole('button', { name: 'Send Feedback' })).toBeVisible()
	})

	test('homepage shows published projects in Selected Work', async ({ page }) => {
		await page.goto('/')
		const selectedWork = page.getByRole('region', { name: 'Selected Work' })
		await expect(selectedWork).toBeVisible()
		await expect(selectedWork.getByText(draftProject.title)).toHaveCount(0)

		await selectedWork
			.getByRole('link', { name: new RegExp(smokeProject.title) })
			.first()
			.click()
		await expect(page).toHaveURL(`/projects/${smokeProject.slug}`)
	})

	test('CV lists work experience and education from the CMS', async ({ page }) => {
		await page.goto('/cv')
		const experience = page.getByRole('region', { name: 'Experience' })
		await expect(experience.getByRole('heading', { name: smokeJob.role })).toBeVisible()
		await expect(experience.getByText(smokeJob.company, { exact: true })).toBeVisible()
		await expect(experience.getByText('Mar 2021 – Present')).toBeVisible()
		await expect(experience.getByText(smokeJob.highlight)).toBeVisible()

		const education = page.getByRole('region', { name: 'Education' })
		await expect(
			education.getByRole('heading', { name: smokeEducation.qualification }),
		).toBeVisible()
	})

	test('contact form renders with the honeypot hidden', async ({ page }) => {
		await page.goto('/contact')
		for (const label of ['Your Name', 'Email Address', 'Subject', 'Message']) {
			await expect(page.getByLabel(label, { exact: true })).toBeVisible()
		}
		await expect(page.locator('#contact-website')).not.toBeInViewport()
		await expect(page.getByRole('button', { name: /Send Message/ })).toBeVisible()
	})

	test('contact form thanks the sender by first name after sending', async ({ page }) => {
		await page.goto('/contact')
		await page.getByLabel('Your Name', { exact: true }).fill(contactSender.name)
		await page.getByLabel('Email Address', { exact: true }).fill(contactSender.email)
		await page.getByLabel('Subject', { exact: true }).fill('E2E subject')
		await page.getByLabel('Message', { exact: true }).fill('Sent by the e2e smoke tests.')
		// The form rejects submissions made within 3 seconds of page load
		await page.waitForTimeout(3_100)
		await page.getByRole('button', { name: /Send Message/ }).click()

		await expect(page.getByText('Thanks for reaching out, Ada!')).toBeVisible()
	})
})

test.describe('Public API access', () => {
	test.beforeAll(seedSmokeContent)
	test.afterAll(cleanupSmokeContent)

	test('anonymous feedback reads only return approved docs, without private fields', async ({
		request,
	}) => {
		const response = await request.get('/api/project-feedback?limit=100&depth=0')
		expect(response.ok()).toBe(true)
		const { docs } = (await response.json()) as { docs: Record<string, unknown>[] }

		const names = docs.map((doc) => doc.name)
		expect(names).toContain(approvedFeedback.name)
		expect(names).not.toContain(pendingFeedback.name)
		for (const doc of docs) {
			expect(doc).not.toHaveProperty('approved')
			expect(doc).not.toHaveProperty('website')
			expect(doc).not.toHaveProperty('submitterHash')
		}
	})

	test('anonymous project reads exclude drafts', async ({ request }) => {
		const response = await request.get('/api/projects?limit=100&depth=0')
		expect(response.ok()).toBe(true)
		const { docs } = (await response.json()) as { docs: { slug: string; status: string }[] }

		const slugs = docs.map((doc) => doc.slug)
		expect(slugs).toContain(smokeProject.slug)
		expect(slugs).not.toContain(draftProject.slug)
		expect(docs.every((doc) => doc.status === 'published')).toBe(true)

		const draftPage = await request.get(`/projects/${draftProject.slug}`)
		expect(draftPage.status()).toBe(404)
	})

	test('contact messages are not publicly readable', async ({ request }) => {
		const response = await request.get('/api/contact-messages')
		expect(response.status()).toBe(403)
	})
})
