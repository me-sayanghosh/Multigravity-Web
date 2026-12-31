# Automatic deploys

`.github/workflows/deploy.yml` builds the site and publishes it to the Cloudflare Pages
project `multigravity-web` on every push to `main` (or by hand: Actions > Deploy > Run workflow).

## One-time setup

1. Cloudflare dashboard > My Profile > API Tokens > Create Token > "Edit Cloudflare Workers"
   template, or a custom token with **Account > Cloudflare Pages > Edit**. Copy it.
2. GitHub > this repository > Settings > Secrets and variables > Actions > New repository secret:
   - `CLOUDFLARE_API_TOKEN`: the token from step 1.
   - `CLOUDFLARE_ACCOUNT_ID`: `887f28deb65f578cce7bb0506881b1f4`.
3. Run the Deploy workflow once to check it.

By hand, the same thing is `npm run build && npx wrangler pages deploy dist --project-name multigravity-web`.

If a run fails with a missing-secret error, re-check both secret names exactly as above.

## Checkout (Dodo Payments)

The Get Pro button opens Dodo's pop-up checkout. Its session is made by the Pages Function
`functions/api/checkout.ts` (logic in `src/server/checkoutSession.ts`), which needs one secret:

1. Dodo dashboard, **Live mode** > Developer > API Keys > create a key. Copy it.
2. Cloudflare dashboard > Workers & Pages > `multigravity-web` > Settings > Variables and Secrets >
   Add > type **Secret**, name `DODO_API_KEY`, paste the key, save. Or, from this folder:
   `npx wrangler pages secret put DODO_API_KEY --project-name multigravity-web`.
3. Redeploy (push to `main`, or Actions > Deploy > Run workflow) so the function picks it up.

Until the secret is set, `/api/checkout` answers 503 and the button falls back to Dodo's hosted
checkout page. The key never goes in the repo, the site bundle or the desktop app.

## License checks for the app

The desktop app activates and checks license keys at `/api/license` (`functions/api/license.ts`,
logic in `src/server/license.ts`). The function asks Dodo and signs the answer; the app unlocks
only with that signature. It needs one secret, and stores nothing:

1. In the app's repository, run `scripts/new-license-key.sh` once. It writes the private key to
   `~/multigravity-release-keys/LICENSE_SIGNING_KEY.txt` and the public half into the app.
2. From this folder:
   `npx wrangler pages secret put LICENSE_SIGNING_KEY --project-name multigravity-web < ~/multigravity-release-keys/LICENSE_SIGNING_KEY.txt`
3. Redeploy, so the function picks it up. Do this before releasing an app that needs it.

Until the secret is set, `/api/license` answers 503: no key can be activated, and computers that
are active already lock when their last answer expires (14 days, or 7 for a monthly key). Never
replace the key: installed apps know only the public half they were built with.

A new Dodo product must be added to `PRODUCTS` in `src/server/license.ts`, or its keys won't
activate. Never remove one that was sold.
