/* Cloudflare Pages Function — served at /unlock
   Verifies a Stripe Checkout session server-side, then unlocks "remove ads".
   The Stripe Payment Link redirects here with ?session={CHECKOUT_SESSION_ID}.
   We confirm payment_status === "paid" with Stripe (never trusting the client),
   set a long-lived cookie, and bounce back to the site.

   Requires an environment variable in Cloudflare Pages:
     STRIPE_SECRET_KEY = sk_test_... (test)  /  sk_live_... (live)
   Set it in: Cloudflare dash -> your Pages project -> Settings ->
   Environment variables (Production + Preview). Never commit it. */
export async function onRequestGet(context) {
  var url = new URL(context.request.url);
  var origin = url.origin;
  var session = url.searchParams.get("session");
  var key = context.env && context.env.STRIPE_SECRET_KEY;

  function bounce(ok) {
    var headers = new Headers({ Location: origin + "/?unlocked=" + (ok ? "1" : "0") });
    if (ok) {
      headers.append("Set-Cookie", "quirky_ads=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure");
    }
    return new Response(null, { status: 302, headers: headers });
  }

  if (!session || !key) return bounce(false);

  try {
    var res = await fetch(
      "https://api.stripe.com/v1/checkout/sessions/" + encodeURIComponent(session),
      { headers: { Authorization: "Bearer " + key } }
    );
    var data = await res.json();
    var paid = res.ok && (data.payment_status === "paid" || data.status === "complete");
    return bounce(!!paid);
  } catch (e) {
    return bounce(false);
  }
}
