// This is client side config only - don't put anything in here that shouldn't be public!
// Set NEXT_PUBLIC_BACKEND_URL to a live Keystone GraphQL endpoint to use the
// real backend. When it is unset the storefront runs in demo mode with a
// local sample catalogue (see lib/demoLink.js) instead of failing with 404s.
// (Previously prod pointed at this frontend's own /api/graphql, which does
// not exist — the Keystone server was never deployed alongside it.)
export const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
export const demoMode = !backendUrl;
export const endpoint = backendUrl;
export const prodEndpoint = backendUrl;
export const perPage = 4;
