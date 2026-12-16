# Updating the site for a release

The builds come from the private desktop repository, whose release workflow
publishes them to [multigravity-releases](https://github.com/me-sayanghosh/multigravity-releases).
The file names carry no version, so the install commands never change.

1. Add the release at the top of `releases` in `src/config/releases.ts`, and its
   notes to `src/content/changelog.ts`.
2. Fill in sizes and checksums. This fails if a file is missing:

   ```bash
   npm run sync:downloads
   ```

3. Check, build and deploy:

   ```bash
   npm run lint && npm test && npm run build
   npx wrangler pages deploy dist --project-name multigravity-web
   ```

`/install.sh` and `/install.ps1` are redirects in `public/_redirects`. Security
headers for Cloudflare Pages are in `public/_headers`; a test keeps them equal
to `src/config/securityHeaders.ts`.

## Still open

- The legal pages (`src/content/legal.ts`) are drafts and need review by someone
  qualified.
- The Pro plan is front end only. Its button is not connected to a checkout, and the
  app does not enforce the 48-hour free period yet (`src/config/pricing.ts`).
- `IS_SHOWCASE` in `src/config/releases.ts` turns the download links off again,
  for showing a version before it is published.
