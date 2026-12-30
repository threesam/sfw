<script lang="ts">
	import Image from '#lib/components/Image.svelte'
	import PortableText from '#lib/components/PortableText.svelte'
	import Seo from '#lib/components/Seo.svelte'
	import type { PageData } from './$types'
	import type { InputValue } from '@portabletext/svelte'
	import { optimize } from '#lib/utils/img.ts'

	let { data }: { data: PageData } = $props()
	let settings = $derived(data.body.settings)
</script>

<Seo
	title="About - Skeleton Flowers and Water"
	description={settings?.description}
/>

<div class="mx-auto max-w-3xl">
	<Image src={settings?.image?.asset?.url} alt="" />
</div>

<PortableText blocks={settings?.body as InputValue} />

<h2 class="mx-auto max-w-2xl px-5 text-3xl font-thin">Founders</h2>
<section class="mx-auto mb-20 grid max-w-2xl gap-5 p-5 lg:grid-cols-2">
	{#each settings?.founders ?? [] as founder (founder)}
		{const { name, image, link } = $derived(founder)}
		<a href={link ?? '#'} class="relative aspect-square">
			<img
				src={optimize(image?.asset?.url, { w: 600 })}
				alt=""
				loading="lazy"
				decoding="async"
				width="600"
				height="600"
				class="h-full w-full object-cover"
			/>
			<div class="absolute inset-0 bg-black/50"></div>
			<h3 class="bg-primary text-dark absolute left-0 top-0 p-3 text-2xl">{name}</h3>
		</a>
	{/each}
</section>
