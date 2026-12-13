<script lang="ts">
	// Vercel Analytics
	import { dev } from '$app/environment';
	import { inject } from '@vercel/analytics';
	import { injectSpeedInsights } from '@vercel/speed-insights/sveltekit';

	inject({ mode: dev ? 'development' : 'production' });
	injectSpeedInsights();

	// Dark mode
	import { ModeWatcher } from 'mode-watcher';
	import { page } from '$app/stores';
	import { languageFromPath, type Language } from '$lib/i18n';

	// Typography
	import P from '$lib/components/typography/p.svelte';
	// Header component
	import Header from './Header.svelte';

	// Import the global styles
	import '../app.css';

	const closure = {
		vi: {
			label: 'Thông báo ngừng hoạt động',
			notice:
				'Shelf Beauty Studio đã ngừng hoạt động vô thời hạn. Ngày mở cửa cuối cùng: 30.11.2026.',
			disclaimer:
				'Một cơ sở mới có thể hoạt động tại địa chỉ cũ của Shelf dưới thương hiệu khác. Cơ sở đó không liên quan đến Shelf Beauty Studio.'
		},
		en: {
			label: 'Closure notice',
			notice:
				'Shelf Beauty Studio has closed indefinitely. Our last day open was November 30, 2026.',
			disclaimer:
				'A new business may operate at our former location under a different brand. It is not affiliated with Shelf Beauty Studio.'
		}
	} satisfies Record<Language, Record<string, string>>;

	$: currentLanguage = languageFromPath($page.url.pathname);
	$: closureText = closure[currentLanguage];
</script>

<div class="app flex min-h-screen flex-col">
	<Header />

	<aside
		aria-label={closureText.label}
		class="bg-primary-surface py-3 text-primary-foreground"
		data-testid="closure-notice"
	>
		<div class="container-shell text-center text-sm leading-6">
			<p class="font-semibold">{closureText.notice}</p>
			<p class="text-primary-foreground/85">{closureText.disclaimer}</p>
		</div>
	</aside>

	<main class="flex-1">
		<ModeWatcher />
		<slot />
	</main>
	<footer class="border-t border-border/70 bg-secondary/45 py-6" id="footer">
		<P class="container-shell text-center text-sm">© Shelf Beauty Studio, Đà Lạt</P>
	</footer>
</div>
