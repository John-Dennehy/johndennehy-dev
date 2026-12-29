import config from '@payload-config'
import { getPayload } from 'payload'
import type React from 'react'
import { LinkedInIcon } from '@/components/icons'
import { LINKEDIN_URL } from '@/config/site'
import { pageMetadata } from '@/lib/metadata'
import type { Education, Technology, WorkExperience } from '@/payload-types'

// Reads the CV from the database at request time, like /projects
export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
	title: 'CV — John Dennehy',
	description:
		'John Dennehy’s CV — work history and education of a frontend and full-stack developer based in London.',
	path: '/cv',
})

const monthYear = new Intl.DateTimeFormat('en-GB', {
	month: 'short',
	year: 'numeric',
	timeZone: 'UTC',
})

/** "Mar 2021 – Present", "Mar 2021 – Jun 2023", "Mar 2021", or null when there are no dates */
function formatDateRange(start?: string | null, end?: string | null, current?: boolean | null) {
	const from = start ? monthYear.format(new Date(start)) : null
	const to = current ? 'Present' : end ? monthYear.format(new Date(end)) : null
	if (from && to) return `${from} – ${to}`
	return from ?? to
}

function technologyNames(techStack: (number | Technology)[] | null | undefined) {
	return (techStack ?? []).flatMap((tech) => (typeof tech === 'number' ? [] : [tech.name]))
}

export default async function CVPage() {
	const payload = await getPayload({ config })

	const [{ docs: jobs }, { docs: education }] = await Promise.all([
		payload.find({
			collection: 'work-experience',
			sort: ['order', '-startDate'],
			depth: 1,
			limit: 100,
		}),
		payload.find({
			collection: 'education',
			sort: ['order', '-startDate'],
			depth: 1,
			limit: 100,
		}),
	])

	const isEmpty = jobs.length === 0 && education.length === 0

	return (
		<section className="px-6 md:px-8 pt-20 pb-16 md:pt-24 md:pb-16">
			<div className="mx-auto max-w-5xl">
				{/* Header */}
				<div className="mb-1 w-16 h-px bg-primary" />
				<h1 className="font-heading animate-fade-in text-4xl md:text-5xl font-bold tracking-tight text-foreground mt-6 mb-4">
					CV
				</h1>
				<div className="animate-fade-in flex flex-wrap items-baseline justify-between gap-4 mb-12">
					<p className="text-muted-foreground max-w-xl leading-relaxed">
						{isEmpty
							? 'My full work history is on LinkedIn for now.'
							: 'Where I’ve worked and what I’ve studied, most recent first.'}
					</p>
					<a
						href={LINKEDIN_URL}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-2 border border-border px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-foreground transition-colors duration-200 hover:border-foreground"
					>
						<LinkedInIcon className="w-4 h-4" title="LinkedIn" titleId="cv-linkedin-icon-title" />
						LinkedIn
					</a>
				</div>

				{jobs.length > 0 && (
					<CVSection title="Experience">
						{jobs.map((job) => (
							<ExperienceRow key={job.id} job={job} />
						))}
					</CVSection>
				)}

				{education.length > 0 && (
					<CVSection title="Education">
						{education.map((item) => (
							<EducationRow key={item.id} item={item} />
						))}
					</CVSection>
				)}
			</div>
		</section>
	)
}

function CVSection({ title, children }: { title: string; children: React.ReactNode }) {
	const id = `cv-${title.toLowerCase()}`
	return (
		<section aria-labelledby={id} className="mb-16">
			<h2
				id={id}
				className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4"
			>
				{title}
			</h2>
			<ol className="border-b border-border">{children}</ol>
		</section>
	)
}

/** One list row: content on the left, dates and location right-aligned on wide screens */
function CVRow({
	heading,
	subheading,
	subheadingUrl,
	dates,
	location,
	children,
}: {
	heading: string
	subheading: string
	subheadingUrl?: string | null
	dates: string | null
	location?: string | null
	children?: React.ReactNode
}) {
	return (
		<li className="grid gap-x-12 gap-y-2 border-t border-border py-8 md:grid-cols-[minmax(0,1fr)_14rem]">
			<div className="min-w-0">
				<h3 className="font-heading text-xl md:text-2xl font-bold text-foreground">{heading}</h3>
				<p className="mt-1 text-foreground">
					{subheadingUrl ? (
						<a
							href={subheadingUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="underline decoration-border underline-offset-4 hover:decoration-foreground"
						>
							{subheading}
						</a>
					) : (
						subheading
					)}
				</p>
				{children}
			</div>
			{(dates || location) && (
				<p className="row-start-1 flex flex-col gap-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground md:col-start-2 md:pt-2 md:text-right">
					{dates && <span>{dates}</span>}
					{location && <span>{location}</span>}
				</p>
			)}
		</li>
	)
}

function TechList({ names }: { names: string[] }) {
	if (names.length === 0) return null
	return (
		<ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-2">
			{names.map((name) => (
				<li key={name} className="border border-border bg-muted px-3 py-1 text-sm text-foreground">
					{name}
				</li>
			))}
		</ul>
	)
}

function ExperienceRow({ job }: { job: WorkExperience }) {
	const highlights = job.highlights ?? []
	return (
		<CVRow
			heading={job.role}
			subheading={job.company}
			subheadingUrl={job.companyUrl}
			dates={formatDateRange(job.startDate, job.endDate, job.current)}
			location={job.location}
		>
			{job.summary && (
				<p className="mt-4 text-muted-foreground leading-relaxed max-w-prose">{job.summary}</p>
			)}
			{highlights.length > 0 && (
				<ul className="mt-4 list-disc space-y-2 pl-5 text-foreground leading-relaxed max-w-prose marker:text-muted-foreground">
					{highlights.map((highlight, index) => (
						<li key={highlight.id ?? index}>{highlight.text}</li>
					))}
				</ul>
			)}
			<TechList names={technologyNames(job.techStack)} />
		</CVRow>
	)
}

function EducationRow({ item }: { item: Education }) {
	return (
		<CVRow
			heading={item.qualification}
			subheading={item.institution}
			subheadingUrl={item.institutionUrl}
			dates={formatDateRange(item.startDate, item.endDate)}
			location={item.location}
		>
			{item.description && (
				<p className="mt-4 text-muted-foreground leading-relaxed max-w-prose">{item.description}</p>
			)}
			<TechList names={technologyNames(item.techStack)} />
		</CVRow>
	)
}
