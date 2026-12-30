<script lang="ts">
	import type { PageData } from './$types'
	import SocialLinks from '#lib/components/SocialLinks.svelte'
	import JsonLd from '#lib/components/JsonLd.svelte'
	import { PortableText, type InputValue } from '@portabletext/svelte'
	import SEO from 'svelte-seo'
	import { page } from '$app/state'
	import type { Project } from '#types'
	import { optimize } from '#lib/utils/img.ts'
	import { canonical } from '#lib/utils/site.ts'
	import { extractGenres, formatStatus } from '#lib/utils/project.ts'

	let { data }: { data: PageData } = $props()

	let project = $derived(data.body.project)
	let pageUrl = $derived(canonical(page.url.pathname))
	let ogImage = $derived(optimize(project?.image?.src, { w: 1200 }))

	const getBackstage = (p: Project | null | undefined) =>
		p?.links?.find(({ title }) => title === 'backstage')

	let backstage = $derived(getBackstage(project))

	function personEntry(name: string, link: string | undefined) {
		return { '@type': 'Person', name, ...(link ? { sameAs: [link] } : {}) }
	}

	let movieLd = $derived.by(() => {
		if (!project) return null
		const genres = extractGenres(project.description)
		const directors = (project.crew ?? []).filter((c) => /director/i.test(c.role))
		return {
			'@type': 'Movie',
			name: project.title,
			description: project.description,
			url: pageUrl,
			image: ogImage,
			inLanguage: 'en',
			countryOfOrigin: { '@type': 'Country', name: 'US' },
			...(genres.length ? { genre: genres } : {}),
			...(project._updatedAt ? { dateModified: project._updatedAt } : {}),
			productionCompany: {
				'@type': 'Organization',
				name: 'Skeleton Flowers and Water',
				url: canonical('/'),
			},
			actor: (project.cast ?? []).map((c) => personEntry(c.name, c.link)),
			...(directors.length
				? { director: directors.map((c) => personEntry(c.name, c.link)) }
				: {}),
			creativeWorkStatus: formatStatus(project.status),
		}
	})
</script>

{#if project}
	<SEO
		title={`${project.title} - Skeleton Flowers and Water`}
		description={project.description}
		openGraph={{
			title: project.title,
			description: project.description,
			url: pageUrl,
			type: 'video.movie',
			images: ogImage ? [{ url: ogImage }] : [],
		}}
	/>

	{#if movieLd}
		<JsonLd data={movieLd} />
	{/if}

	<section
		style="--primary: {project.image.color}"
		class="bg-dark bg-gradient-3 relative grid h-32 w-full place-content-center lg:h-64"
	>
		<h1 class="text-bold font-display text-dark relative z-0 text-center text-3xl lg:text-5xl">
			{project.title}
		</h1>
	</section>

	<section class="text-xl">
		{#if project.status === 'pre-production' && backstage}
			<div
				class="text-light shadow-primary mx-auto my-32 max-w-xl border border-slate-700 p-10 shadow-md"
			>
				This project is in active development, see available roles on <a
					class="border-primary text-light border-b transition-all duration-300 hover:border-transparent"
					href={backstage.href}
					data-umami-event="social-click"
					data-umami-event-platform="backstage"
					data-umami-event-location="project-notice">backstage</a
				>
			</div>
		{/if}

		<div class="mx-auto max-w-2xl px-5 my-32" style={`--primary: ${project.image.color}`}>
			{#if project.body}
				<h2 class="font-thin text-center text-2xl sm:text-4xl mb-3 font-normal">abstract</h2>

				<div class="portable-text mb-32 text-center text-light font-extralight text-xl sm:text-2xl">
					<PortableText value={project.body as InputValue} />
				</div>
			{/if}

			{#if project.cast}
				<h2 class="font-thin mb-3 text-center text-2xl sm:text-4xl">cast</h2>

				<ul class="mb-32">
					{#each project.cast as castMember (castMember)}
						<li class="grid grid-cols-2 gap-3 items-center text-left wrap-anywhere mb-2">
							<span class="text-right text-gray-300 text-base">{castMember.castname}</span>

							{#if castMember.name && castMember.link}
								<a
									class="border-primary hover:text-primary h-max w-fit border-b transition-all duration-300 hover:border-transparent hover:tracking-wider"
									href={castMember.link}>{castMember.name}</a
								>
							{:else}
								<span>{castMember.name}</span>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}

			{#if project.crew}
				<h2 class="font-thin mb-3 text-center text-2xl sm:text-4xl">crew</h2>

				<ul>
					{#each project.crew as crewMember (crewMember)}
					<li class="grid grid-cols-2 gap-3 items-center text-left wrap-anywhere mb-2">
						<span class="text-right text-gray-300 text-base">{crewMember.role}</span>

							{#if crewMember.name && crewMember.link}
								<a
									class="border-primary hover:text-primary h-max w-fit border-b transition-all duration-300 hover:border-transparent hover:tracking-wider"
									href={crewMember.link}>{crewMember.name}</a
								>
							{:else}
								<span>{crewMember.name}</span>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		{#if project.links?.length}
			<div class="flex w-full items-center justify-center mb-32">
				<SocialLinks size={40} links={project.links} color={project.image.color} location="project" />
			</div>
		{/if}

		{#if project.posters}
			<figure class="flex aspect-[3/4] w-full justify-center px-5 mb-32 lg:max-h-[50vh]">
				<img
					class="aspect-[3/4] object-contain lg:max-h-[50vh]"
					src={optimize(project.posters[0]?.src, { w: 900 })}
					alt={'poster for ' + project.title}
					loading="lazy"
					decoding="async"
					width="675"
					height="900"
				/>
			</figure>
		{/if}
	</section>
{/if}
