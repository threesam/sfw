<script lang="ts">
	import { cartItems, showCart, type CartItem } from '#lib/store.ts'
	import type { PageData } from './$types'
	import { page } from '$app/state'
	import { goto } from '$app/navigation'
	import { trackCart } from '#lib/utils/umami.ts'
	import DescriptionToggle from '#lib/components/DescriptionToggle.svelte'
	import JsonLd from '#lib/components/JsonLd.svelte'
	import Seo from '#lib/components/Seo.svelte'
	import { canonical } from '#lib/utils/site.ts'
	import type { PrintfulSyncVariant } from '#types'
	import { optimize } from '#lib/utils/img.ts'

	let { data }: { data: PageData } = $props()

	// $derived, not a one-off destructure: /merch/a -> /merch/b reuses this component,
	// and a plain const would keep showing product a.
	let product = $derived(data.body.product)
	let variants = $derived(product.variants)

	let selectedVariantId = $derived(page.url.searchParams.get('v'))

	let selectedVariant: (PrintfulSyncVariant & { quantity?: number }) | undefined = $derived(
		variants.find((v) => String(v.id) === String(selectedVariantId)) ?? variants[0]
	)

	function getSize(variant: PrintfulSyncVariant) {
		const parenMatch = variant.product?.name?.match(/\(.*\/\s*(.+?)\)/)
		if (parenMatch) return parenMatch[1]
		const parts = variant.name.split(' - ')
		return parts.length > 1 ? parts[parts.length - 1] : 'one size'
	}

	function selectVariant(id: number | string) {
		goto(`?v=${id}`, { replace: true, reset: false })
	}

	function addToCart({ variant }: { variant: PrintfulSyncVariant & { quantity?: number } }) {
		let isAlreadyAdded = false
		const items: CartItem[] = []
		$cartItems.forEach((item) => {
			if (variant.id === item.id) {
				isAlreadyAdded = true
				item.quantity++
			}
			items.push(item)
		})

		if (!isAlreadyAdded) {
			variant.quantity = 1
			items.push(variant as CartItem)
		}

		$cartItems = items
		$showCart = true
		trackCart({ variant, type: 'add-to-cart' })
	}

	$effect(() => {
		const first = variants[0]
		if (!selectedVariantId && first) {
			selectVariant(first.id)
		}
	})

	// One group, one Product per size: the sizes share this page but each has its own
	// price, sku and ?v= address. Shipping and returns restate what the page says below.
	let productLd = $derived.by(() => {
		const pageUrl = canonical(page.url.pathname)
		const description = `${product.name}. Limited apparel from Skeleton Flowers and Water.`
		return {
			'@type': 'ProductGroup',
			productGroupID: String(product.id),
			name: product.name,
			description,
			url: pageUrl,
			brand: { '@type': 'Brand', name: 'Skeleton Flowers and Water' },
			category: 'Apparel',
			variesBy: ['https://schema.org/size'],
			hasVariant: variants
				.filter((v) => Number.isFinite(Number(v.retail_price)))
				.map((v) => ({
					'@type': 'Product',
					sku: v.sku,
					name: v.name,
					description,
					image: product.thumbnail_url,
					size: getSize(v),
					offers: {
						'@type': 'Offer',
						price: Number(v.retail_price),
						priceCurrency: v.currency ?? 'USD',
						availability: 'https://schema.org/InStock',
						itemCondition: 'https://schema.org/NewCondition',
						url: `${pageUrl}?v=${v.id}`,
						shippingDetails: {
							'@type': 'OfferShippingDetails',
							shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'USD' },
							shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
						},
						hasMerchantReturnPolicy: {
							'@type': 'MerchantReturnPolicy',
							applicableCountry: 'US',
							returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
						},
					},
				})),
		}
	})
</script>

<Seo
	title={`${product.name} - Skeleton Flowers and Water`}
	description={`${product.name}. Limited apparel from Skeleton Flowers and Water.`}
	image={product.thumbnail_url}
/>

<JsonLd data={productLd} />

<section class="mx-auto max-w-7xl p-5">
	{#if product && selectedVariant}
		<div class="flex max-w-full flex-col md:flex-row">
			<img
				class="bg-gradient-to-tr from-slate-700 md:w-2/3"
				src={optimize(product.thumbnail_url, { w: 800 })}
				alt={product.name}
				width="800"
				height="800"
				fetchpriority="high"
			/>

			<div class="h-full md:w-1/3 lg:pl-10">
				<h1 class="font-display pt-5 text-4xl">{product.name}</h1>

				<p class="mb-3 text-lg">
					<b>{selectedVariant.retail_price}</b>
					{selectedVariant.currency}
				</p>

				<div class="mb-8 pt-5">
					<h2 id="size-label" class="mb-2 text-base font-semibold uppercase tracking-wide">Size</h2>
					<div class="flex gap-3" role="group" aria-labelledby="size-label">
						{#each variants as variant (variant.id)}
							<button
								type="button"
								aria-pressed={selectedVariant?.id === variant.id}
								onclick={() => selectVariant(variant.id)}
								class={`${
									selectedVariant?.id === variant.id
										? 'text-dark bg-gradient-to-tr from-slate-100 to-gray-500 font-extrabold'
										: ''
								} flex h-12 w-24 items-center justify-center border transition duration-300 ease-in-out hover:scale-95 hover:opacity-100`}
							>
								{getSize(variant)}
							</button>
						{/each}
					</div>
				</div>

				<button
					onclick={() => {
						const v = selectedVariant ?? variants[0]
						if (v) addToCart({ variant: v })
					}}
					class="hover:bg-primary hover:text-dark hover:border-primary flex w-full items-center justify-center border p-4 text-white opacity-90 transition-all duration-300 hover:font-bold"
				>
					<span class="font-display text-lg uppercase">Add To Cart</span>
				</button>
				<p class="py-3 text-xs italic text-red-500">
					<b class="uppercase">final sale:</b> custom item not subject to returns.
				</p>
				<DescriptionToggle
					title="Shipping Details"
					description="US Orders only, shipping included for limited time."
				/>
			</div>
		</div>
	{/if}
</section>
