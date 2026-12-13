import { redirect, type RequestHandler } from '@sveltejs/kit';

// The studio has closed; old booking links land on the closure notice.
export const GET: RequestHandler = () => {
	redirect(307, '/vi');
};
