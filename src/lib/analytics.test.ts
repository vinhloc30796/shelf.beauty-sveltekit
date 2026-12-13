import { afterEach, describe, expect, test, vi } from 'vitest';

import { trackConversion } from './analytics';

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe('trackConversion', () => {
	test('reports the reviews action with only its send_to destination', () => {
		const gtag = vi.fn();
		vi.stubGlobal('window', { gtag });

		trackConversion('AW-123', 'reviews');

		expect(gtag).toHaveBeenCalledOnce();
		expect(gtag).toHaveBeenCalledWith('event', 'conversion', {
			send_to: 'AW-123/Ww1qCPSC5bMZEJue89oq'
		});
		expect(gtag.mock.calls[0][2]).not.toHaveProperty('event_callback');
	});

	test('does nothing when the tag ID is missing', () => {
		const gtag = vi.fn();
		vi.stubGlobal('window', { gtag });

		trackConversion(undefined, 'reviews');

		expect(gtag).not.toHaveBeenCalled();
	});

	test('does nothing when gtag is absent or not callable', () => {
		vi.stubGlobal('window', {});
		expect(() => trackConversion('AW-123', 'reviews')).not.toThrow();

		vi.stubGlobal('window', { gtag: 'not-a-function' });
		expect(() => trackConversion('AW-123', 'reviews')).not.toThrow();
	});

	test('contains errors thrown by gtag', () => {
		vi.stubGlobal('window', {
			gtag: () => {
				throw new Error('analytics unavailable');
			}
		});

		expect(() => trackConversion('AW-123', 'reviews')).not.toThrow();
	});
});
