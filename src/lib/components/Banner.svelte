<script lang="ts">
	import { fly } from 'svelte/transition'
	import Image from './Image.svelte'
	import { mobileCover, optimize } from '#lib/utils/img.ts'
	import { readableOn } from '#lib/utils/contrast.ts'

	let {
		height = '',
		status = '',
		title = '',
		description = '',
		slug = '',
		path = '/',
		image = {} as any,
	}: {
		height?: string
		status?: string
		title?: string
		description?: string
		slug?: string
		path?: string
		image?: { src?: string | null; alt?: string | null; color?: string | null }
	} = $props()

	let handle = $derived(path + slug)
	let preloadSrc = $derived(optimize(image.src, { w: 1600 }))

	// The film title is set in the poster's dominant color against the near-black
	// page, and nothing bounds what Sanity returns - a dark poster yields an
	// unreadable title. Keep the raw value for the decorative gradient, and set
	// type in a contrast-guaranteed version of the same hue.
	const titleColor = $derived(readableOn(image.color))
</script>

<svelte:head>
	{#if preloadSrc}
		<link
			rel="preload"
			as="image"
			media="(width < 640px)"
			href={mobileCover(image.src)}
			fetchpriority="high"
		/>
		<link
			rel="preload"
			as="image"
			media="(width >= 640px)"
			href={preloadSrc}
			fetchpriority="high"
		/>
	{/if}
</svelte:head>

<section
	class="relative flex max-h-[94vh] min-h-[70vh] flex-col items-start justify-start gap-0 overflow-hidden lg:flex-row lg:items-end lg:gap-8"
	style={height ? `height: ${height}` : ''}
>
	<Image src={image.src} alt={image.alt} priority width={1600} mobile={mobileCover(image.src)} />
	<div class={`bg-gradient-fade absolute inset-0 ${height ? 'hidden' : ''}`}></div>
	{#if title || description}
		<div
			style={image.color ? `--primary: ${image.color}` : ''}
			in:fly={{ x: -50, duration: 400 }}
			class="absolute bottom-0 left-0 max-w-lg p-5 lg:p-10"
		>
			<span class="text-sm uppercase text-gray-300">{status.replace(/-/g, ' ')}</span>
			<h1 class="font-display py-2 text-3xl lg:text-6xl" style="color: {titleColor};">{title}</h1>
			<p>{description}</p>
			{#if slug}
				<a
					href={handle}
					class="hover:text-primary inline-block pt-5 underline underline-offset-4 transition-all duration-300 hover:underline-offset-1"
				>
					{title ? `Learn more about ${title}` : 'Learn more'}
				</a>
			{/if}
		</div>
	{/if}
</section>
