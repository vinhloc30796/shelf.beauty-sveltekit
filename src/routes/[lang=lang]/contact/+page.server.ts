import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// The studio has closed; send old contact links to the closure notice.
// Temporary redirect so browsers don't cache it if the page ever returns.
export const load: PageServerLoad = ({ params }) => {
	redirect(307, `/${params.lang}`);
};
