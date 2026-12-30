<script lang="ts">
	import '../app.css'
	import Cart from '#lib/components/Cart.svelte'
	import Header from '#lib/components/Header.svelte'
	import Footer from '#lib/components/Footer.svelte'
	import JsonLd from '#lib/components/JsonLd.svelte'
	import { showCart } from '#lib/store.ts'
	import Seo from '#lib/components/Seo.svelte'
	import { setContext } from 'svelte'
	import { page } from '$app/state'
	import { optimize } from '#lib/utils/img.ts'
	import { SITE_URL } from '#lib/utils/site.ts'
	import type { LayoutData } from './$types'
	import type { Snippet } from 'svelte'

	let { data, children }: { data: LayoutData; children: Snippet } = $props()

	let settings = $derived(data.body.settings)
	setContext('settings', () => settings)
	let ogImage = $derived(optimize(settings?.image?.asset?.url, { w: 1200 }))

	let organizationLd = $derived({
		'@type': 'Organization',
		name: 'Skeleton Flowers and Water',
		alternateName: 'SF+W',
		url: SITE_URL,
		logo: ogImage,
		description: settings?.description,
		foundingDate: '2020',
		founder: (settings?.founders ?? []).map((f) => ({ '@type': 'Person', name: f.name })),
		sameAs: (settings?.links ?? []).map((l) => l.href),
	})
</script>

<!-- Pages render their own Seo. An error has no page to do it. -->
{#if page.error}
	<Seo title="Error {page.status} - Skeleton Flowers and Water" noindex />
{/if}

<JsonLd data={organizationLd} />

<Header />
{#if $showCart}
	<Cart />
{/if}

<main class="min-h-screen pt-16">
	{@render children()}
</main>

<Footer {data} />
