<script lang="ts">
	import { page } from '$app/stores';
	import SeoHead from '$lib/components/SeoHead.svelte';
	import { localizedPath, type Language } from '$lib/i18n';
	import { socialImages } from '$lib/seo';
	import heroImage from '$lib/images/operations/4.jpg?enhanced';
	import detailImage from '$lib/images/operations/1.jpg?enhanced';
	import shelfLogo from '$lib/images/branding/shelf-dark-landscape.png';

	const copy = {
		vi: {
			title: 'Shelf Beauty Studio đã ngừng hoạt động',
			description:
				'Shelf Beauty Studio tại Đà Lạt đã ngừng hoạt động vô thời hạn. Ngày mở cửa cuối cùng là 30.11.2026.',
			eyebrow: 'Thông báo ngừng hoạt động',
			heading: 'Cảm ơn bạn đã đồng hành cùng Shelf.',
			body: 'Shelf Beauty Studio đã ngừng hoạt động vô thời hạn. Ngày mở cửa cuối cùng của tụi mình là 30.11.2026. Cảm ơn từng khách quen ở Đà Lạt và từng vị khách ghé thăm đã tin tưởng gửi đôi tay, mái tóc và những buổi chiều thư giãn cho Shelf.',
			noBookings: 'Shelf không còn nhận đặt lịch.',
			heroAlt: 'Hoa ly hồng phía trước khu làm dịch vụ của Shelf Beauty Studio',
			detailAlt: 'Khu chờ Shelf Beauty Studio với mẫu nail, hoa và ghế sofa ấm cúng',
			archiveHeading: 'Những gì Shelf để lại',
			archiveBody:
				'Bảng dịch vụ cuối cùng và lời nhắn của khách vẫn được giữ lại trên trang này để lưu niệm.',
			services: 'Xem bảng dịch vụ cũ',
			reviews: 'Đọc lời nhắn của khách'
		},
		en: {
			title: 'Shelf Beauty Studio has closed',
			description:
				'Shelf Beauty Studio in Da Lat has closed indefinitely. Our last day open was November 30, 2026.',
			eyebrow: 'Closure notice',
			heading: 'Thank you for being part of Shelf.',
			body: 'Shelf Beauty Studio has closed indefinitely. Our last day open was November 30, 2026. Thank you to every local client in Da Lat and every visitor who trusted Shelf with their hands, their hair, and their quiet afternoons.',
			noBookings: 'Shelf no longer takes bookings.',
			heroAlt: 'Pink lilies in the foreground with Shelf Beauty Studio service chairs behind them',
			detailAlt: 'Shelf Beauty Studio waiting area with nail samples, flowers, and a warm sofa',
			archiveHeading: 'What Shelf leaves behind',
			archiveBody: 'Our final service menu and guest notes stay on this site as a keepsake.',
			services: 'View the past service menu',
			reviews: 'Read guest notes'
		}
	} satisfies Record<Language, Record<string, string>>;

	$: currentLanguage = $page.params.lang as Language;
	$: text = copy[currentLanguage];
</script>

<SeoHead
	title={text.title}
	description={text.description}
	path={`/${currentLanguage}`}
	image={socialImages.home}
/>

<section
	class="container-shell grid gap-8 py-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:py-16"
>
	<div>
		<img
			src={shelfLogo}
			alt="Shelf Beauty Studio"
			width="1000"
			height="500"
			class="mb-8 aspect-[2/1] w-64 max-w-full dark:brightness-150"
		/>
		<p class="mb-4 max-w-xl text-base font-semibold text-primary">{text.eyebrow}</p>
		<h1 class="max-w-3xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
			{text.heading}
		</h1>
		<p class="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">{text.body}</p>
		<p class="mt-5 max-w-2xl text-base font-semibold text-foreground">{text.noBookings}</p>
	</div>

	<div>
		<div class="relative overflow-hidden rounded-2xl bg-secondary">
			<enhanced:img
				src={heroImage}
				alt={text.heroAlt}
				loading="eager"
				fetchpriority="high"
				decoding="async"
				sizes="(min-width: 1024px) 48vw, 100vw"
				class="aspect-[4/5] w-full object-cover sm:aspect-[5/4] lg:aspect-[4/5]"
			/>
		</div>
	</div>
</section>

<section class="container-shell pb-14 lg:pb-20">
	<div class="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
		<div class="surface-panel overflow-hidden">
			<enhanced:img
				src={detailImage}
				alt={text.detailAlt}
				loading="lazy"
				decoding="async"
				sizes="(min-width: 1024px) 36vw, 100vw"
				class="h-full min-h-80 w-full object-cover"
			/>
		</div>

		<div class="surface-panel flex flex-col justify-center p-6 sm:p-8">
			<h2 class="text-2xl font-semibold tracking-tight text-foreground">{text.archiveHeading}</h2>
			<p class="mt-3 max-w-xl leading-7 text-muted-foreground">{text.archiveBody}</p>
			<div class="mt-6 flex flex-col gap-3 sm:flex-row">
				<a
					href={localizedPath(currentLanguage, '/services')}
					class="inline-flex min-h-12 items-center justify-center rounded-md border border-primary/35 bg-background px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
				>
					{text.services}
				</a>
				<a
					href={localizedPath(currentLanguage, '/reviews')}
					class="inline-flex min-h-12 items-center justify-center rounded-md border border-primary/35 bg-background px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
				>
					{text.reviews}
				</a>
			</div>
		</div>
	</div>
</section>
