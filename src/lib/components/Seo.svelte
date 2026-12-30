<script lang="ts">
	import { getContext } from 'svelte'
	import { page } from '$app/state'
	import { optimize } from '#lib/utils/img.ts'
	import { canonical } from '#lib/utils/site.ts'
	import type { LayoutData } from '../../routes/$types'

	interface Props {
		title: string
		/** Left out, the page uses the site's own description and image. */
		description?: string | null | undefined
		image?: string | null | undefined
		type?: string
		noindex?: boolean
	}

	let { title, description, image, type = 'website', noindex = false }: Props = $props()

	// From the root layout: a page's own `body` replaces the layout's in page.data.
	const getSettings = getContext<() => LayoutData['body']['settings']>('settings')
	let settings = $derived(getSettings())
	let summary = $derived(description || settings?.description)
	let picture = $derived(image || optimize(settings?.image?.asset?.url, { w: 1200 }))
	let url = $derived(canonical(page.url.pathname))
</script>

<!-- One set of tags per page. Render this once, from the page and not the layout. -->
<svelte:head>
	<title>{title}</title>
	<link rel="canonical" href={url} />
	<meta name="robots" content={noindex ? 'noindex,follow' : 'index,follow'} />
	<meta property="og:site_name" content="Skeleton Flowers and Water" />
	<meta property="og:title" content={title} />
	<meta property="og:type" content={type} />
	<meta property="og:url" content={url} />
	{#if summary}
		<meta name="description" content={summary} />
		<meta property="og:description" content={summary} />
	{/if}
	{#if picture}
		<meta property="og:image" content={picture} />
	{/if}
	<meta name="twitter:card" content={picture ? 'summary_large_image' : 'summary'} />
</svelte:head>
