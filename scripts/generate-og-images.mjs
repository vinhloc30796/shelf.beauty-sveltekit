import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outputDir = path.join(root, 'static', 'og');
const logoPath = path.join(root, 'src/lib/images/branding/shelf-dark-landscape.png');

const width = 1200;
const height = 630;
const panelWidth = 470;
const dividerWidth = 12;
const photoX = panelWidth + dividerWidth;
const photoWidth = width - photoX;

const colors = {
	cream: '#EAE1C9',
	ink: '#1F120E',
	rust: '#8B3C22',
	turquoise: '#51BCBF',
	white: '#FFF8EE',
	softCream: '#F6EEDB'
};

const textStyles = {
	title: { size: 52, lineHeight: 58, weight: 800 },
	subtitle: { size: 25, lineHeight: 33, weight: 650 }
};

const logo = {
	width: 280,
	height: 140,
	x: 58,
	y: 58
};

const pages = [
	{
		source: 'src/lib/images/operations/4.jpg',
		output: 'home.jpg',
		position: 'south',
		softBlend: true,
		titleLines: ['SHELF ĐÃ NGỪNG', 'HOẠT ĐỘNG'],
		disclaimer: 'Cơ sở mới tại địa chỉ cũ (nếu có) không liên quan đến Shelf Beauty Studio.'
	},
	{
		source: 'src/lib/images/operations/9.jpg',
		output: 'reviews.jpg',
		position: 'center',
		titleLines: ['Khách nói gì', 'về Shelf'],
		subtitleLines: ['Cảm nhận thật từ', 'khách ghé studio']
	}
];

const escapeXml = (value) =>
	value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');

const renderTextLines = (
	lines,
	x,
	y,
	{ size, lineHeight, weight },
	fill,
	opacity = 1,
	extraAttributes = ''
) =>
	lines
		.map(
			(line, index) =>
				`<text x="${x}" y="${
					y + index * lineHeight
				}" font-size="${size}" font-weight="${weight}" opacity="${opacity}" fill="${fill}" ${extraAttributes}>${escapeXml(
					line
				)}</text>`
		)
		.join('');

// Match the editorial soft-blend concept: opaque parchment at left,
// a localized fade, and untouched photography at right.
const closurePaper = '#F6EBDD';
const closureInk = '#51291C';
const closurePhotoX = 420;
const footer = { x: 70, y: 530, width: 935, height: 59, padding: 28 };

// Measure actual rendered glyphs, not estimated font metrics. Font fallback varies
// between local and deployment environments, so size the raster to its safe area.
const renderFooterText = async (value) => {
	const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="100"><text x="16" y="60" font-family="Arial, 'Liberation Sans', 'DejaVu Sans', sans-serif" font-size="22" font-weight="700" fill="${closureInk}">${escapeXml(value)}</text></svg>`);
	const { data, info } = await sharp(svg).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

	let left = info.width;
	let right = -1;
	let top = info.height;
	let bottom = -1;
	for (let y = 0; y < info.height; y++) {
		for (let x = 0; x < info.width; x++) {
			if (!data[(y * info.width + x) * info.channels + 3]) continue;
			left = Math.min(left, x);
			right = Math.max(right, x);
			top = Math.min(top, y);
			bottom = Math.max(bottom, y);
		}
	}
	if (right < left || left === 0 || top === 0 || right === info.width - 1 || bottom === info.height - 1) {
		throw new Error('Closure footer text empty or clipped');
	}

	const maxWidth = footer.width - 2 * footer.padding;
	const maxHeight = footer.height - 20;
	const rendered = await sharp(data, {
		raw: { width: info.width, height: info.height, channels: info.channels }
	})
		.extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
		.resize({ width: maxWidth, height: maxHeight, fit: 'inside', withoutEnlargement: true })
		.png()
		.toBuffer({ resolveWithObject: true });

	if (rendered.info.width > maxWidth || rendered.info.height > maxHeight) {
		throw new Error('Closure footer text exceeds its safe area');
	}
	return {
		input: rendered.data,
		left: footer.x + footer.padding,
		top: footer.y + Math.floor((footer.height - rendered.info.height) / 2)
	};
};

const homeOverlaySvg = (page) =>
	Buffer.from(`
		<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
			<defs>
				<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="430" y1="0" x2="845" y2="0">
					<stop offset="0" stop-color="${closurePaper}"/>
					<stop offset=".26" stop-color="${closurePaper}" stop-opacity=".94"/>
					<stop offset=".52" stop-color="${closurePaper}" stop-opacity=".67"/>
					<stop offset=".77" stop-color="${closurePaper}" stop-opacity=".23"/>
					<stop offset="1" stop-color="${closurePaper}" stop-opacity="0"/>
				</linearGradient>
			</defs>
			<rect width="${width}" height="${height}" fill="url(#fade)"/>
			<g fill="${closureInk}" font-family="Arial, 'Liberation Sans', 'DejaVu Sans', sans-serif">
				<text x="70" y="188" font-size="19" font-weight="700" letter-spacing="4" fill="#A15E3C">THÔNG BÁO CHÍNH THỨC</text>
				<g font-family="'Liberation Serif', Georgia, 'Times New Roman', 'DejaVu Serif', serif">
					${renderTextLines(page.titleLines, 70, 274, { size: 74, lineHeight: 80, weight: 400 }, closureInk)}
				</g>
				<text x="70" y="440" font-size="27">Vô thời hạn · Ngày cuối: <tspan font-weight="700">30.11.2026</tspan></text>
				<rect x="${footer.x}" y="${footer.y}" width="${footer.width}" height="${footer.height}" rx="8" fill="#FFF3E4" fill-opacity=".94"/>
				<rect x="${footer.x}" y="${footer.y}" width="5" height="${footer.height}" fill="${colors.rust}"/>
			</g>
		</svg>
	`);

const overlaySvg = (page) => {
	const contentX = 58;
	const titleY = 320;
	const subtitleY = titleY + page.titleLines.length * textStyles.title.lineHeight + 22;

	return Buffer.from(`
		<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
			<defs>
				<linearGradient id="photo-tone" x1="0" x2="1" y1="0" y2="1">
					<stop offset="0%" stop-color="${colors.ink}" stop-opacity="0.12"/>
					<stop offset="54%" stop-color="${colors.rust}" stop-opacity="0.03"/>
					<stop offset="100%" stop-color="${colors.ink}" stop-opacity="0.2"/>
				</linearGradient>
			</defs>
			<rect x="0" y="0" width="${panelWidth}" height="${height}" fill="${colors.cream}"/>
			<path d="M0 0H${panelWidth}V${height}H0Z" fill="${colors.white}" opacity="0.22"/>
			<circle cx="386" cy="88" r="132" fill="${colors.rust}" opacity="0.08"/>
			<circle cx="74" cy="560" r="180" fill="${colors.turquoise}" opacity="0.1"/>
			<rect x="${photoX}" y="0" width="${photoWidth}" height="${height}" fill="url(#photo-tone)"/>
			<rect x="${panelWidth}" y="0" width="${dividerWidth}" height="${height}" fill="${colors.rust}"/>
			<rect x="${panelWidth + dividerWidth - 3}" y="0" width="3" height="${height}" fill="${colors.turquoise}"/>
			<line x1="${contentX}" y1="238" x2="${contentX + 198}" y2="238" stroke="${colors.turquoise}" stroke-width="5" stroke-linecap="round"/>
			<g font-family="Arial, Helvetica, 'DejaVu Sans', sans-serif">
				${renderTextLines(page.titleLines, contentX, titleY, textStyles.title, colors.ink)}
				${renderTextLines(page.subtitleLines, contentX, subtitleY, textStyles.subtitle, colors.rust, 0.92)}
			</g>
		</svg>
	`);
};

await mkdir(outputDir, { recursive: true });

for (const page of pages) {
	const input = path.join(root, page.source);
	const output = path.join(outputDir, page.output);
	const logoImage = await sharp(logoPath)
		.resize({ width: page.softBlend ? 230 : logo.width, withoutEnlargement: true })
		.png()
		.toBuffer();
	const pagePhotoX = page.softBlend ? closurePhotoX : photoX;
	const pagePhotoWidth = width - pagePhotoX;
	const photo = await sharp(input)
		.resize(pagePhotoWidth, height, { fit: 'cover', position: page.position })
		.jpeg({ quality: 94, mozjpeg: true })
		.toBuffer();
	const overlay = page.softBlend ? homeOverlaySvg(page) : overlaySvg(page);
	const footerLayers = page.softBlend ? [await renderFooterText(page.disclaimer)] : [];

	await sharp({
		create: {
			width,
			height,
			channels: 4,
			background: page.softBlend ? closurePaper : colors.cream
		}
	})
		.composite([
			{ input: photo, top: 0, left: pagePhotoX },
			{ input: overlay, top: 0, left: 0 },
			...footerLayers,
			{ input: logoImage, top: page.softBlend ? 30 : logo.y, left: page.softBlend ? 70 : logo.x }
		])
		.jpeg({ quality: 88, mozjpeg: true })
		.toFile(output);

	const metadata = await sharp(output).metadata();
	if (metadata.width !== width || metadata.height !== height) {
		throw new Error(
			`${page.output} must be ${width}x${height}; got ${metadata.width}x${metadata.height}`
		);
	}

	console.log(`Generated static/og/${page.output} (${metadata.width}x${metadata.height})`);
}
