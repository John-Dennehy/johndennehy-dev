import { getPayload } from 'payload'
import config from '../../src/payload.config.js'
import { assertLocalDatabase } from './localDatabase'

export const smokeProject = {
	title: 'E2E Smoke Project',
	slug: 'e2e-smoke-project',
}

export const contactSender = { name: 'Ada Lovelace', email: 'e2e-contact@example.com' }

export const draftProject = { title: 'E2E Draft Project', slug: 'e2e-draft-project' }

export const smokeJob = {
	role: 'E2E Smoke Engineer',
	company: 'E2E Smoke Company',
	highlight: 'Seeded by the e2e smoke tests',
}
export const smokeEducation = { qualification: 'E2E Smoke Certificate', institution: 'E2E Academy' }

export const approvedFeedback = { name: 'E2E Approved', message: 'Visible to everyone' }
export const pendingFeedback = { name: 'E2E Pending', message: 'Awaiting moderation' }

/**
 * Seeds a published project with one approved and one unapproved piece of feedback,
 * plus one job and one qualification for the CV page.
 * Everything is namespaced with "e2e" and removed again by cleanupSmokeContent.
 */
export async function seedSmokeContent(): Promise<void> {
	await cleanupSmokeContent()
	const payload = await getPayload({ config })

	const project = await payload.create({
		collection: 'projects',
		data: {
			...smokeProject,
			summary: 'Seeded by the e2e smoke tests.',
			stage: 'in-progress',
			status: 'published',
		},
	})

	await payload.create({
		collection: 'project-feedback',
		data: { ...approvedFeedback, project: project.id, approved: true },
	})
	await payload.create({
		collection: 'project-feedback',
		data: { ...pendingFeedback, project: project.id, approved: false },
	})
	await payload.create({
		collection: 'work-experience',
		data: {
			role: smokeJob.role,
			company: smokeJob.company,
			startDate: '2021-03-01T00:00:00.000Z',
			current: true,
			highlights: [{ text: smokeJob.highlight }],
		},
	})
	await payload.create({
		collection: 'education',
		data: { ...smokeEducation, startDate: '2019-09-01T00:00:00.000Z' },
	})
	await payload.create({
		collection: 'projects',
		data: { ...draftProject, summary: 'Draft seeded by the e2e smoke tests.', status: 'draft' },
	})
}

export async function cleanupSmokeContent(): Promise<void> {
	const payload = await getPayload({ config })
	assertLocalDatabase()

	await payload.delete({
		collection: 'contact-messages',
		where: { email: { equals: contactSender.email } },
	})

	await payload.delete({
		collection: 'work-experience',
		where: { company: { equals: smokeJob.company } },
	})
	await payload.delete({
		collection: 'education',
		where: { institution: { equals: smokeEducation.institution } },
	})

	const { docs } = await payload.find({
		collection: 'projects',
		where: { slug: { in: [smokeProject.slug, draftProject.slug] } },
		depth: 0,
	})
	for (const project of docs) {
		await payload.delete({
			collection: 'project-feedback',
			where: { project: { equals: project.id } },
		})
		await payload.delete({ collection: 'projects', id: project.id })
	}
}
