/* Runs before all routes. Two jobs:

   1. INTERNAL-FILE GUARD — the deploy uploads the whole working directory
      (direct-upload project), which includes repo docs, tests and scripts.
      Those are not site content; serve 404 for them so they are never
      publicly fetchable. Keep this list in sync when adding repo-level files.

   2. CANONICAL-HOST REDIRECT — inert until CANONICAL_HOST is set. 301s the
      old Pages host and www.<canonical> to the apex, preserving path+query.
      Branch-preview hosts (<hash>.playorbit.pages.dev) are an exact-match
      miss and stay browsable. */

// Retired apps: 301 to the hub so old links and indexed URLs don't 404.
const RETIRED = /^\/apps\/(fire|weeks|split)\//;

const INTERNAL = [
  /^\/[^/]+\.md$/i,        // all root-level markdown (PROJECT-STATUS, CLAUDE, README, …)
  /^\/(test|scripts)\//,   // regression tests, maintenance scripts
  /^\/package\.json$/,
  /^\/\.[^/]+(\/|$)/       // dotfiles AND dot-directories (.gitignore, .claude/…)
                           // The trailing (\/|$) is load-bearing: anchored to $
                           // alone this matched "/.gitignore" but NOT
                           // "/.claude/worktrees/…", so an agent worktree left
                           // in the tree would have been uploaded and served.
];

export async function onRequest(context) {
  const url = new URL(context.request.url);

  if (INTERNAL.some((re) => re.test(url.pathname))) {
    return new Response("Not found", { status: 404 });
  }

  if (RETIRED.test(url.pathname)) {
    return Response.redirect(new URL("/", url).toString(), 301);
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
