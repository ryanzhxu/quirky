/* Canonical-host redirect. Runs before all routes. INERT until CANONICAL_HOST
   is set (at go-live), so it can ship early without risk. Redirects two hosts to
   the apex, preserving path + query, 301 permanent:
     - the old Pages host `playorbit.pages.dev`  (pages.dev isn't our zone)
     - `www.<canonical>`                          (apex-canonical, www -> apex)
   Branch-preview hosts (<hash>.playorbit.pages.dev) are an EXACT-match miss, so
   they pass through and stay browsable. */
export async function onRequest(context) {
  const canonical = context.env.CANONICAL_HOST; // "quirky.gg" at go-live
  if (canonical) {
    const url = new URL(context.request.url);
    const h = url.hostname;
    if (h === "playorbit.pages.dev" || h === "www." + canonical) {
      url.hostname = canonical;
      return Response.redirect(url.toString(), 301);
    }
  }
  return context.next();
}
