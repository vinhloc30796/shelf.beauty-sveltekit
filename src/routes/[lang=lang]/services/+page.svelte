<script lang="ts">
	import { page } from '$app/stores';
	import SeoHead from '$lib/components/SeoHead.svelte';
	import { type Language } from '$lib/i18n';
	import menuImage from '$lib/images/operations/8.jpg?enhanced';
	import { formatMenuPrice, serviceMenu } from '$lib/menu/menu';
	import { socialImages } from '$lib/seo';
	import Sparkles from 'lucide-svelte/icons/sparkles';

	const copy = {
		vi: {
			title: 'Bảng dịch vụ cũ',
			seoTitle: 'Bảng dịch vụ cũ của Shelf Beauty Studio (đã ngừng hoạt động)',
			seoDescription:
				'Bảng dịch vụ và giá cuối cùng của Shelf Beauty Studio tại Đà Lạt, được lưu lại sau khi studio ngừng hoạt động ngày 30.11.2026.',
			intro:
				'Đây là bảng dịch vụ và giá cuối cùng của Shelf trước khi ngừng hoạt động ngày 30.11.2026, được giữ lại để lưu niệm.',
			note: 'Shelf không còn nhận đặt lịch. Giá bên dưới chỉ mang tính tham khảo.',
			categories: 'Xem nhanh theo dịch vụ',
			includes: 'Bao gồm',
			heroAlt: 'Bảng mẫu nail và không gian xanh phía trước Shelf Beauty Studio'
		},
		en: {
			title: 'Past service menu',
			seoTitle: 'Past service menu of Shelf Beauty Studio (closed)',
			seoDescription:
				'The final service menu and prices of Shelf Beauty Studio in Da Lat, kept after the studio closed on November 30, 2026.',
			intro:
				'This is the final service menu and price list from Shelf before it closed on November 30, 2026, kept here as a keepsake.',
			note: 'Shelf no longer takes bookings. Prices below are for reference only.',
			categories: 'Browse by service',
			includes: 'Includes',
			heroAlt: 'Nail sample display and greenery outside Shelf Beauty Studio'
		}
	} satisfies Record<Language, Record<string, string>>;

	$: currentLanguage = $page.params.lang as Language;
	$: text = copy[currentLanguage];
</script>

<SeoHead
	title={text.seoTitle}
	description={text.seoDescription}
	path={`/${currentLanguage}/services`}
	image={socialImages.home}
/>

<section
	class="container-shell grid gap-8 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-16"
>
	<div>
		<div
			class="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-foreground"
		>
			<Sparkles class="h-5 w-5" aria-hidden="true" />
		</div>
		<h1 class="max-w-3xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
			{text.title}
		</h1>
		<p class="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">{text.intro}</p>
		<p class="mt-5 max-w-2xl text-sm leading-6 text-muted-foreground">{text.note}</p>
	</div>

	<div class="overflow-hidden rounded-2xl bg-secondary">
		<enhanced:img
			src={menuImage}
			alt={text.heroAlt}
			loading="eager"
			fetchpriority="high"
			decoding="async"
			sizes="(min-width: 1024px) 44vw, 100vw"
			class="aspect-[5/4] w-full object-cover"
		/>
	</div>
</section>

<nav
	class="sticky top-20 z-30 border-y border-border/80 bg-background/95 backdrop-blur"
	aria-label={text.categories}
>
	<div class="container-shell flex gap-2 overflow-x-auto py-3">
		{#each serviceMenu.categories as category}
			<a
				href={`#${category.id}`}
				class="shrink-0 rounded-full border border-primary/25 bg-background px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
			>
				{category.name[currentLanguage]}
			</a>
		{/each}
	</div>
</nav>

<div class="container-shell py-10 lg:py-16">
	<div class="mx-auto max-w-5xl space-y-14 lg:space-y-20">
		{#each serviceMenu.categories as category, categoryIndex}
			<section id={category.id} class="scroll-mt-40" aria-labelledby={`${category.id}-title`}>
				<div class="mb-5 flex items-end justify-between gap-5 border-b border-primary/30 pb-4">
					<h2
						id={`${category.id}-title`}
						class="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
					>
						{category.name[currentLanguage]}
					</h2>
					<span class="text-sm font-semibold tabular-nums text-primary" aria-hidden="true">
						{String(categoryIndex + 1).padStart(2, '0')}
					</span>
				</div>

				<ul class="divide-y divide-border/70">
					{#each category.services as service}
						<li class="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
							<div class="min-w-0">
								<h3 class="text-base font-semibold leading-6 text-foreground sm:text-lg">
									{service.name[currentLanguage]}
								</h3>
								{#if service.description}
									<p class="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
										{service.description[currentLanguage]}
									</p>
								{/if}
								{#if service.inclusions?.length}
									<p class="mt-2 text-xs font-semibold text-primary">{text.includes}</p>
									<ul
										class="mt-1 flex max-w-3xl flex-wrap gap-x-2 text-sm leading-6 text-muted-foreground"
									>
										{#each service.inclusions as inclusion, index}
											<li>
												{inclusion[currentLanguage]}{index < service.inclusions.length - 1
													? ','
													: ''}
											</li>
										{/each}
									</ul>
								{/if}
							</div>
							<p class="shrink-0 font-semibold tabular-nums text-primary sm:text-right">
								{formatMenuPrice(service.price, currentLanguage)}
							</p>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
</div>
