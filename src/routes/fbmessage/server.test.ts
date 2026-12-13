import { describe, expect, test } from 'vitest';

import { GET } from './+server';

describe('GET /fbmessage', () => {
	test('temporarily redirects old booking links to the Vietnamese closure notice', () => {
		let thrown: unknown;
		try {
			GET({} as never);
		} catch (error) {
			thrown = error;
		}

		expect(thrown).toMatchObject({ status: 307, location: '/vi' });
	});
});
