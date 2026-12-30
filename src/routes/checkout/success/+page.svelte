<script lang="ts">
	import type { PageData } from './$types'
	import Seo from '#lib/components/Seo.svelte'
	import { optimize } from '#lib/utils/img.ts'

	let { data }: { data: PageData } = $props()

	const { settings } = data.body

	// ponytail: deliberately untracked — success_url (stripe.ts) has no session_id,
	// so this URL can't tell a real purchase from a refresh/direct-visit/bot. See
	// PR "umami tracking robustness" for the session-verified upgrade path.
</script>

<Seo title="Order confirmation - Skeleton Flowers and Water" noindex />

<section class="relative flex h-screen items-center justify-center">
	<img
		class="absolute inset-0 mx-auto object-contain opacity-5"
		src={optimize(settings?.image?.asset?.url, { w: 1200 })}
		alt=""
		loading="lazy"
		decoding="async"
	/>
	<div class="relative z-0 mb-20 max-w-4xl">
		<h1 class="mb-5 text-4xl">Thanks for your order!</h1>
		<a
			class="font-display hover:border-primary hover:bg-primary hover:text-dark flex w-full items-center justify-center border p-4 text-lg text-white opacity-90 transition-all duration-300 hover:font-bold"
			href="/">visit homepage</a
		>
	</div>
</section>
