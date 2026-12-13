import { expect, test } from '@playwright/test';

const expectSeoUrls = async (
	page: import('@playwright/test').Page,
	path: string,
	expectedTitle: string,
	expectedDescription: string,
	expectedImage: string
) => {
	const absoluteUrl = `https://www.shelf.beauty${path}`;
	const unprefixedPath = path.replace(/^\/(vi|en)(?=\/|$)/, '') || '/';
	const viPath = unprefixedPath === '/' ? '/vi' : `/vi${unprefixedPath}`;
	const enPath = unprefixedPath === '/' ? '/en' : `/en${unprefixedPath}`;

	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', absoluteUrl);
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', expectedTitle);
	await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
		'content',
		expectedDescription
	);
	await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', absoluteUrl);
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', expectedImage);
	await expect(page.locator('link[rel="alternate"][hreflang="vi"]')).toHaveAttribute(
		'href',
		`https://www.shelf.beauty${viPath}`
	);
	await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
		'href',
		`https://www.shelf.beauty${enPath}`
	);
	await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
		'href',
		`https://www.shelf.beauty${viPath}`
	);
	await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
		'content',
		'summary_large_image'
	);
	await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
		'content',
		expectedImage
	);
};

test('retired booking, contact, and directions routes send visitors to the closure notice', async ({
	request
}) => {
	for (const [path, location] of [
		['/directions', '/vi'],
		['/fbmessage', '/vi'],
		['/contact', '/vi'],
		['/vi/contact', '/vi'],
		['/en/contact', '/en']
	] as const) {
		const response = await request.get(path, { maxRedirects: 0 });

		expect(response.status(), path).toBe(307);
		expect(response.headers().location, path).toBe(location);
	}

	expect((await request.get('/vi/fbmessage', { maxRedirects: 0 })).status()).toBe(404);
	expect((await request.get('/en/fbmessage', { maxRedirects: 0 })).status()).toBe(404);
});

test('legacy public page URLs redirect permanently to Vietnamese URLs', async ({ request }) => {
	const home = await request.get('/', { maxRedirects: 0 });
	const reviews = await request.get('/reviews', { maxRedirects: 0 });
	const services = await request.get('/services', { maxRedirects: 0 });

	expect(home.status()).toBe(308);
	expect(home.headers().location).toBe('/vi');
	expect(reviews.status()).toBe(308);
	expect(reviews.headers().location).toBe('/vi/reviews');
	expect(services.status()).toBe(308);
	expect(services.headers().location).toBe('/vi/services');
});

const closureNotices = {
	vi: {
		notice:
			'Shelf Beauty Studio đã ngừng hoạt động vô thời hạn. Ngày mở cửa cuối cùng: 30.11.2026.',
		disclaimer:
			'Một cơ sở mới có thể hoạt động tại địa chỉ cũ của Shelf dưới thương hiệu khác. Cơ sở đó không liên quan đến Shelf Beauty Studio.'
	},
	en: {
		notice: 'Shelf Beauty Studio has closed indefinitely. Our last day open was November 30, 2026.',
		disclaimer:
			'A new business may operate at our former location under a different brand. It is not affiliated with Shelf Beauty Studio.'
	}
} as const;

test('every localized page shows the closure notice and offers no booking or contact channel', async ({
	page
}) => {
	for (const language of ['vi', 'en'] as const) {
		for (const path of ['', '/services', '/reviews']) {
			await page.goto(`/${language}${path}`);

			const notice = page.getByTestId('closure-notice');
			await expect(notice).toContainText(closureNotices[language].notice);
			await expect(notice).toContainText(closureNotices[language].disclaimer);

			const hrefs = await page
				.locator('a')
				.evaluateAll((links) =>
					links
						.map((link) => link.getAttribute('href'))
						.filter((href): href is string => href !== null)
				);
			for (const href of hrefs) {
				expect(href, `${language}${path}`).not.toMatch(
					/m\.me|facebook\.com|tel:|\/directions|\/fbmessage|\/contact/
				);
			}
		}
	}
});

test('localized homepages announce the closure without booking actions, hours, or promotions', async ({
	page
}) => {
	await page.goto('/vi');

	await expect(
		page.getByRole('heading', { level: 1, name: 'Cảm ơn bạn đã đồng hành cùng Shelf.' })
	).toBeVisible();
	await expect(page.getByText('Shelf không còn nhận đặt lịch.')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Đặt hẹn', exact: true })).toHaveCount(0);
	await expect(page.getByText('Giờ mở cửa', { exact: true })).toHaveCount(0);
	await expect(page.getByText(/Ưu đãi/)).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Xem bảng dịch vụ cũ' })).toHaveAttribute(
		'href',
		'/vi/services'
	);

	await page.goto('/en');

	await expect(
		page.getByRole('heading', { level: 1, name: 'Thank you for being part of Shelf.' })
	).toBeVisible();
	await expect(page.getByText('Shelf no longer takes bookings.')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Book appointment', exact: true })).toHaveCount(0);
	await expect(page.getByText('Opening hours', { exact: true })).toHaveCount(0);
	await expect(page.getByText(/Offers through/)).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Read guest notes' })).toHaveAttribute(
		'href',
		'/en/reviews'
	);
});

test('localized reviews render route-language content and Google reviews action', async ({
	page
}) => {
	await page.goto('/vi/reviews');

	await expect(page.getByRole('heading', { name: /Lời nhắn từ khách của Shelf/i })).toBeVisible();

	await page.goto('/en/reviews');

	await expect(page.getByRole('heading', { name: /Guest notes/i })).toBeVisible();
	await expect(
		page.getByRole('link', { name: 'View all Google reviews', exact: true })
	).toBeVisible();
});

test('localized service menu is kept as a priced archive without booking actions', async ({
	page
}) => {
	await page.goto('/vi/services');

	await expect(page.getByRole('heading', { name: 'Bảng dịch vụ cũ' })).toBeVisible();
	const vietnameseGeneralNails = page.getByRole('region', { name: 'Nail cơ bản' });
	await expect(vietnameseGeneralNails).toBeVisible();
	await expect(vietnameseGeneralNails.getByText('100.000₫ / bộ', { exact: true })).toBeVisible();
	await expect(page.getByText('Shelf không còn nhận đặt lịch.', { exact: false })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Đặt hẹn với Shelf' })).toHaveCount(0);

	await page.goto('/en/services');

	await expect(page.getByRole('heading', { name: 'Past service menu' })).toBeVisible();
	const englishGeneralNails = page.getByRole('region', { name: 'General nail services' });
	await expect(englishGeneralNails).toBeVisible();
	await expect(englishGeneralNails.getByText('100,000₫ / set', { exact: true })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Book with Shelf' })).toHaveCount(0);
	await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test('service menu stays within a mobile viewport while category links remain scrollable', async ({
	page
}) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto('/vi/services');

	const pageOverflows = await page.evaluate(
		() => document.documentElement.scrollWidth > document.documentElement.clientWidth
	);
	expect(pageOverflows).toBe(false);

	const categoryLinks = page
		.getByRole('navigation', { name: 'Xem nhanh theo dịch vụ' })
		.locator('div');
	await expect(categoryLinks).toBeVisible();
	expect(await categoryLinks.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
		true
	);
});

test('language switcher and navigation use real localized links', async ({ page }) => {
	await page.goto('/vi/reviews');

	await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
	await expect(page.getByRole('link', { name: 'Trang chủ', exact: true })).toHaveAttribute(
		'href',
		'/vi'
	);
	await expect(page.getByRole('link', { name: 'Đánh giá', exact: true })).toHaveAttribute(
		'href',
		'/vi/reviews'
	);
	await expect(page.getByRole('link', { name: 'Dịch vụ', exact: true })).toHaveAttribute(
		'href',
		'/vi/services'
	);
	await expect(page.getByRole('link', { name: 'Liên hệ', exact: true })).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'English' }).first()).toHaveAttribute(
		'href',
		'/en/reviews'
	);

	await page.goto('/en/services');

	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute(
		'href',
		'/en'
	);
	await expect(page.getByRole('link', { name: 'Reviews', exact: true })).toHaveAttribute(
		'href',
		'/en/reviews'
	);
	await expect(page.getByRole('link', { name: 'Services', exact: true })).toHaveAttribute(
		'href',
		'/en/services'
	);
	await expect(page.getByRole('link', { name: 'Contact', exact: true })).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Tiếng Việt' }).first()).toHaveAttribute(
		'href',
		'/vi/services'
	);
});

test('localized pages render self-canonical SEO metadata and hreflang alternates', async ({
	page
}) => {
	await page.goto('/vi');
	await expectSeoUrls(
		page,
		'/vi',
		'Shelf Beauty Studio đã ngừng hoạt động',
		'Shelf Beauty Studio tại Đà Lạt đã ngừng hoạt động vô thời hạn. Ngày mở cửa cuối cùng là 30.11.2026.',
		'https://www.shelf.beauty/og/home.jpg'
	);

	await page.goto('/en');
	await expectSeoUrls(
		page,
		'/en',
		'Shelf Beauty Studio has closed',
		'Shelf Beauty Studio in Da Lat has closed indefinitely. Our last day open was November 30, 2026.',
		'https://www.shelf.beauty/og/home.jpg'
	);

	await page.goto('/vi/reviews');
	await expectSeoUrls(
		page,
		'/vi/reviews',
		'Đánh giá, Shelf Beauty Studio',
		'Đọc cảm nhận của khách và đánh giá Google của Shelf Beauty Studio tại Đà Lạt.',
		'https://www.shelf.beauty/og/reviews.jpg'
	);

	await page.goto('/en/reviews');
	await expectSeoUrls(
		page,
		'/en/reviews',
		'Guest notes, Shelf Beauty Studio reviews',
		'Read guest notes and Google reviews for Shelf Beauty Studio in Da Lat.',
		'https://www.shelf.beauty/og/reviews.jpg'
	);

	await page.goto('/vi/services');
	await expectSeoUrls(
		page,
		'/vi/services',
		'Bảng dịch vụ cũ của Shelf Beauty Studio (đã ngừng hoạt động)',
		'Bảng dịch vụ và giá cuối cùng của Shelf Beauty Studio tại Đà Lạt, được lưu lại sau khi studio ngừng hoạt động ngày 30.11.2026.',
		'https://www.shelf.beauty/og/home.jpg'
	);

	await page.goto('/en/services');
	await expectSeoUrls(
		page,
		'/en/services',
		'Past service menu of Shelf Beauty Studio (closed)',
		'The final service menu and prices of Shelf Beauty Studio in Da Lat, kept after the studio closed on November 30, 2026.',
		'https://www.shelf.beauty/og/home.jpg'
	);
});

const squareLogoAssetPaths = (urls: string[]) =>
	Array.from(
		new Set(
			urls
				.map((url) => new URL(url).pathname)
				.filter((pathname) => /shelf-(dark|light)-logo[^/]*\.png$/.test(pathname))
		)
	);

test('header downloads only the square logo for the active theme', async ({ browser }) => {
	for (const theme of [
		{ colorScheme: 'light', expectedAsset: 'shelf-dark-logo' },
		{ colorScheme: 'dark', expectedAsset: 'shelf-light-logo' }
	] as const) {
		const context = await browser.newContext({ colorScheme: theme.colorScheme });
		const page = await context.newPage();
		const requestedUrls: string[] = [];
		page.on('request', (request) => requestedUrls.push(request.url()));

		await page.goto('/vi/services');
		await expect(page.getByTestId('header-logo')).toBeVisible();
		await page.waitForLoadState('load');
		expect(await page.locator('html').evaluate((html) => html.classList.contains('dark'))).toBe(
			theme.colorScheme === 'dark'
		);

		const requestedLogoPaths = squareLogoAssetPaths(requestedUrls);
		expect(requestedLogoPaths).toHaveLength(1);
		expect(requestedLogoPaths[0]).toContain(theme.expectedAsset);

		await context.close();
	}
});

test('header logo pre-paint setup uses a same-origin external script', async ({ page }) => {
	const response = await page.goto('/vi/services');
	const markup = await response?.text();
	const setupPosition = markup?.indexOf('data-header-logo-bootstrap') ?? -1;
	expect(setupPosition).toBeGreaterThan(-1);
	const scriptPosition = markup?.lastIndexOf('<script', setupPosition) ?? -1;
	const scriptOpeningTag = markup?.slice(scriptPosition, markup.indexOf('>', scriptPosition) + 1);
	expect(scriptOpeningTag).toContain('src="/header-logo-theme.js"');
	expect(scriptOpeningTag).not.toContain('%sveltekit.nonce%');
});

test('both header logos follow a theme toggle and request the newly active asset', async ({
	page
}) => {
	const requestedUrls: string[] = [];
	page.on('request', (request) => requestedUrls.push(request.url()));

	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/vi/services');
	await expect(page.locator('html')).not.toHaveClass(/dark/);

	await page.getByRole('button', { name: 'Toggle theme' }).click();
	await expect(page.locator('html')).toHaveClass(/dark/);
	await page.getByRole('button', { name: 'Open navigation menu' }).click();

	const headerLogos = page.getByTestId('header-logo');
	await expect(headerLogos).toHaveCount(2);
	expect(
		await headerLogos.evaluateAll((logos) =>
			logos.every((logo) => getComputedStyle(logo).backgroundImage.includes('shelf-light-logo'))
		)
	).toBe(true);

	await expect
		.poll(() => squareLogoAssetPaths(requestedUrls))
		.toEqual(expect.arrayContaining([expect.stringContaining('shelf-light-logo')]));
});

test('both header placements reserve a 48 by 48 logo box', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/vi/services');

	const headerLogos = page.getByTestId('header-logo');
	await expect(headerLogos).toHaveCount(1);
	await page.getByRole('button', { name: 'Open navigation menu' }).click();
	await expect(headerLogos).toHaveCount(2);

	const boxes = await headerLogos.evaluateAll((logos) =>
		logos.map((logo) => {
			const { width, height } = logo.getBoundingClientRect();
			return { width, height };
		})
	);
	expect(boxes).toEqual([
		{ width: 48, height: 48 },
		{ width: 48, height: 48 }
	]);
});

test('landscape page logos expose intrinsic dimensions and render at two to one', async ({
	page
}) => {
	for (const path of ['/vi', '/vi/reviews']) {
		await page.goto(path);
		const logo = page.getByRole('img', { name: 'Shelf Beauty Studio', exact: true });
		await expect(logo).toHaveAttribute('width', '1000');
		await expect(logo).toHaveAttribute('height', '500');
		expect(
			await logo.evaluate((image) => {
				const { width, height } = image.getBoundingClientRect();
				return width / height;
			})
		).toBeCloseTo(2, 5);
	}
});

test('affected mobile routes stay at or below 0.05 CLS across fresh navigations', async ({
	browser
}) => {
	test.setTimeout(120_000);
	for (const path of ['/vi', '/vi/reviews', '/vi/services']) {
		for (let run = 0; run < 3; run += 1) {
			const context = await browser.newContext({
				viewport: { width: 390, height: 844 }
			});
			await context.addInitScript(() => {
				let cumulativeLayoutShift = 0;
				const layoutShifts: Array<{
					value: number;
					startTime: number;
					sources: string[];
				}> = [];
				const recordLayoutShifts = (entries: PerformanceEntry[]) => {
					for (const entry of entries) {
						const layoutShift = entry as PerformanceEntry & {
							hadRecentInput: boolean;
							sources?: Array<{ node?: Node | null }>;
							value: number;
						};
						if (layoutShift.hadRecentInput) continue;
						cumulativeLayoutShift += layoutShift.value;
						layoutShifts.push({
							value: layoutShift.value,
							startTime: layoutShift.startTime,
							sources:
								layoutShift.sources?.flatMap(({ node }) =>
									node instanceof Element
										? [
												`${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ''}${
													node.getAttribute('class')
														? `.${node.getAttribute('class')?.trim().replace(/\s+/g, '.')}`
														: ''
												}`
											]
										: []
								) ?? []
						});
					}
				};
				const observer = new PerformanceObserver((list) => recordLayoutShifts(list.getEntries()));
				observer.observe({ type: 'layout-shift', buffered: true });
				Object.defineProperty(window, '__shelfTakeLayoutShiftResult', {
					value: () => {
						recordLayoutShifts(observer.takeRecords());
						return { value: cumulativeLayoutShift, entries: layoutShifts };
					}
				});
			});
			const page = await context.newPage();
			await page.goto(path);
			await page.waitForLoadState('networkidle');
			await page.evaluate(async () => {
				await document.fonts.ready;
				const visibleImages = Array.from(document.images).filter((image) => {
					const bounds = image.getBoundingClientRect();
					return bounds.width > 0 && bounds.height > 0;
				});
				await Promise.all(
					visibleImages.map(
						(image) =>
							image.complete ||
							new Promise<void>((resolve) => {
								image.addEventListener('load', () => resolve(), { once: true });
								image.addEventListener('error', () => resolve(), { once: true });
							})
					)
				);
				await new Promise<void>((resolve) =>
					requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
				);
			});
			await page.waitForTimeout(1000);

			const layoutShiftResult = await page.evaluate(() =>
				(
					window as Window &
						typeof globalThis & {
							__shelfTakeLayoutShiftResult: () => {
								value: number;
								entries: Array<{ value: number; startTime: number; sources: string[] }>;
							};
						}
				).__shelfTakeLayoutShiftResult()
			);
			expect(
				layoutShiftResult.value,
				`${path} run ${run + 1}: ${JSON.stringify(layoutShiftResult.entries)}`
			).toBeLessThanOrEqual(0.05);
			await context.close();
		}
	}
});
