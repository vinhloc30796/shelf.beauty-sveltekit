import { localizedPath, type Language } from './i18n';

const apexHostname = 'shelf.beauty';
const canonicalHostname = 'www.shelf.beauty';
const firstPartyHostnames = new Set([apexHostname, canonicalHostname, 'localhost', '127.0.0.1']);

export const siteOrigin = `https://${canonicalHostname}`;
export const siteName = 'Shelf Beauty Studio';

export const toAbsoluteUrl = (path: string) => {
	if (path.startsWith('http://') || path.startsWith('https://')) {
		const url = new URL(path);
		if (!firstPartyHostnames.has(url.hostname)) return path;

		url.protocol = 'https:';
		url.hostname = canonicalHostname;
		url.port = '';
		return url.toString();
	}

	const normalizedPath = path.startsWith('/') ? path : `/${path}`;
	return new URL(`${siteOrigin}${normalizedPath}`).toString();
};

export const canonicalRedirectUrl = (requestUrl: URL) => {
	if (requestUrl.hostname !== apexHostname) return null;

	const targetUrl = new URL(requestUrl);
	targetUrl.protocol = 'https:';
	targetUrl.hostname = canonicalHostname;
	targetUrl.port = '';
	if (targetUrl.pathname === '/') targetUrl.pathname = '/vi';
	return targetUrl.toString();
};

export type HreflangAlternate = {
	hreflang: Language | 'x-default';
	href: string;
};

export const buildHreflangAlternates = (pathname: string): HreflangAlternate[] => {
	const viPath = localizedPath('vi', pathname);
	const enPath = localizedPath('en', pathname);

	return [
		{ hreflang: 'vi', href: toAbsoluteUrl(viPath) },
		{ hreflang: 'en', href: toAbsoluteUrl(enPath) },
		{ hreflang: 'x-default', href: toAbsoluteUrl(viPath) }
	];
};

export const socialImages = {
	home: toAbsoluteUrl('/og/home.jpg'),
	reviews: toAbsoluteUrl('/og/reviews.jpg')
} as const;

export const defaultSocialImage = socialImages.home;
