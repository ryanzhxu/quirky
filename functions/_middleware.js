/* Runs before all routes. Two jobs:

   1. INTERNAL-FILE GUARD — the deploy uploads the whole working directory
      (direct-upload project), which includes repo docs, tests and scripts.
      Those are not site content; serve 404 for them so they are never
      publicly fetchable. Keep this list in sync when adding repo-level files.

   2. CANONICAL-HOST REDIRECT — inert until CANONICAL_HOST is set. 301s the
      old Pages host and www.<canonical> to the apex, preserving path+query.
      Branch-preview hosts (<hash>.playorbit.pages.dev) are an exact-match
      miss and stay browsable. */

const INTERNAL = [
  /^\/[^/]+\.md$/i,        // all root-level markdown (PROJECT-STATUS, CLAUDE, README, …)
  /^\/(test|scripts)\//,   // regression tests, maintenance scripts
  /^\/package\.json$/,
  /^\/\.[^/]+$/            // dotfiles (.gitignore, …)
];

export async function onRequest(context) {
  const url = new URL(context.request.url);

  if (INTERNAL.some((re) => re.test(url.pathname))) {
    return new Response("Not found", { status: 404 });
  }

  const canonical = context.env.CANONICAL_HOST; // "quirky.gg" at go-live
  if (canonical) {
    const h = url.hostname;
    if (h === "playorbit.pages.dev" || h === "www." + canonical) {
      url.hostname = canonical;
      return Response.redirect(url.toString(), 301);
    }
  }
  return context.next();
}
