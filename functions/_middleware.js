/* Permanent redirect from the old Pages host to the custom domain.
   Runs before all routes. INERT until CANONICAL_HOST is set (at go-live),
   so it can ship early without risk. Only the EXACT apex `playorbit.pages.dev`
   is redirected — branch-preview hosts (<hash>.playorbit.pages.dev) pass
   through so they stay browsable. Path + query are preserved; 301 permanent. */
export async function onRequest(context) {
  const canonical = context.env.CANONICAL_HOST; // set to "quirky.gg" at go-live
  const url = new URL(context.request.url);
  if (canonical && url.hostname === "playorbit.pages.dev") {
    url.hostname = canonical;
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
