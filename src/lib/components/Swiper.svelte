<script lang="ts">
	import Image from '#lib/components/Image.svelte'
	import Icons from '#lib/components/Icons.svelte'
	import type { Project } from '#types'
	import { onMount, tick } from 'svelte'
	import { mobileCover, optimize } from '#lib/utils/img.ts'

	let { slides = [] as Project[], title = '' }: { slides?: Project[]; title?: string } = $props()

	let track = $state<HTMLDivElement | null>(null)
	// Poster art is only revealed on hover. Native lazy loading eagerly
	// downloads every hidden overlay within a few screens of the carousel.
	let activePoster = $state<string | null>(null)
	let isBeginning = $state(true)
	let isEnd = $state(false)

	function update() {
		if (!track) return
		isBeginning = track.scrollLeft <= 1
		isEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1
	}

	function scrollByDir(dir: 1 | -1) {
		if (!track) return
		const first = track.firstElementChild as HTMLElement | null
		const step = first ? first.getBoundingClientRect().width : track.clientWidth * 0.8
		track.scrollBy({ left: dir * step, behavior: 'smooth' })
	}

	onMount(async () => {
		await tick()
		update()
	})
</script>

<section class="bg-dark relative py-10">
	<div class="lg:px-10">
		<div class="flex justify-between p-5 lg:px-0">
			{#if title}
				<h2 class="font-display text-light shadow-primary drop-shadow-lg">{title}</h2>
			{/if}
			<a
				class="hidden underline underline-offset-4 transition-all duration-300 hover:underline-offset-2 lg:block"
				href="/projects"
			>
				view all
			</a>
		</div>

		<div class="relative">
			{#if !isBeginning}
				<button
					type="button"
					aria-label="previous"
					class="bg-dark absolute left-0 top-0 z-10 hidden h-full w-10 rotate-180 items-center justify-center lg:flex"
					onclick={() => scrollByDir(-1)}
				>
					<Icons type="caretRight" strokeColor="var(--primary)" />
				</button>
			{/if}

			<div
				bind:this={track}
				onscroll={update}
				class="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
			>
				{#each slides as slide (slide)}
					{const { slug, title: slideTitle, image, posters } = $derived(slide)}
					<div class="mb-10 w-[78vw] flex-none snap-start pr-2 sm:w-[44vw] lg:w-[30%]">
						<!-- The track clips an outside ring and the cover paints over an inside
						     one, so the ring is drawn on top: light over dark, for any cover. -->
						<a
							href={`/projects/${slug}`}
							class="group relative block focus-visible:outline-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:border-2 focus-visible:after:border-white focus-visible:after:shadow-[inset_0_0_0_2px_black]"
							onpointerenter={() => (activePoster = posters?.[0]?.url ?? null)}
							onfocus={() => (activePoster = posters?.[0]?.url ?? null)}
						>
							<div class="relative aspect-[3/4] bg-red-500">
								<div class="absolute inset-0 grayscale">
									<Image src={image?.src} alt="" width={800} mobile={mobileCover(image?.src)} />
								</div>
								{#if posters?.[0]?.url && posters[0].url === activePoster}
									<span
										class="absolute inset-0 aspect-[3/4] h-full w-full bg-black opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
									>
										<img
											class="mx-auto h-full object-contain"
											src={optimize(posters[0].url, { w: 800 })}
											alt=""
											decoding="async"
											width="600"
											height="800"
										/>
									</span>
								{/if}
							</div>
							<h3 class="pt-3 text-center text-xl">{slideTitle}</h3>
						</a>
					</div>
				{/each}
				<div
					class="border-primary bg-dark bg-gradient-3 text-dark relative mb-10 grid w-[78vw] flex-none snap-start place-content-center border-2 pr-2 sm:w-[44vw] lg:hidden"
				>
					<a
						href="/projects/"
						class="absolute inset-0 grid place-content-center text-lg lowercase underline underline-offset-2"
					>
						all projects
					</a>
				</div>
			</div>

			{#if !isEnd}
				<button
					type="button"
					aria-label="next"
					class="bg-dark absolute right-0 top-0 z-10 hidden h-full w-10 items-center justify-center lg:flex"
					onclick={() => scrollByDir(1)}
				>
					<Icons type="caretRight" strokeColor="var(--primary)" />
				</button>
			{/if}
		</div>
	</div>
</section>
