# Swapping showcase links for real release links

Today the site runs in **showcase mode**. The download buttons, commands and
checksums use the real file names, but no GitHub Release exists yet, so a click
stays on the page and shows a "Not published yet" note. This guide turns that
into real downloads. It takes about ten minutes once the release is up.

## Before you start

The release must be **published** (not a draft) at
`https://github.com/multigravity/multigravity/releases` with tag `vX.Y.Z` and
these eight files attached, named exactly like this (they come from the
desktop app's `electron-builder.yml`):

| OS      | Files                                                                     |
| ------- | ------------------------------------------------------------------------- |
| macOS   | `MultiGravity-X.Y.Z-arm64.dmg`, `MultiGravity-X.Y.Z-x64.dmg`              |
| Windows | `MultiGravity-Setup-X.Y.Z-x64.exe`, `MultiGravity-Setup-X.Y.Z-arm64.exe`  |
| Linux   | `MultiGravity-X.Y.Z-x86_64.AppImage`, `MultiGravity-X.Y.Z-arm64.AppImage` |
|         | `multi-gravity_X.Y.Z_amd64.deb`, `multi-gravity_X.Y.Z_arm64.deb`          |

If your repository is not `multigravity/multigravity`, change `site.repo` and
`site.links` in `src/config/site.ts` first; every link is built from there.

## Steps

1. **Record the release.** In `src/config/releases.ts` add the new release at the
   top of `releases` (version, date as `YYYY-MM-DD`, tag). The first entry is the
   one the site offers. Add its notes to `src/content/changelog.ts`.

2. **Fill in sizes and checksums.**

   ```bash
   npm run sync:downloads
   ```

   This reads the release from the GitHub API and writes
   `src/config/releaseAssets.json`. It stops with exit code 1, writing nothing,
   if any of the eight files is missing. Useful options:
   - `--tag v1.2.0` and `--repo owner/name` if the defaults are wrong.
   - `GITHUB_TOKEN=…` to avoid the anonymous API rate limit.
   - `--hash-downloads` downloads and hashes any file GitHub has no checksum for.
     Normally not needed: GitHub records a SHA-256 digest for every asset, and a
     `SHA256SUMS` file attached to the release is also read.

   Files that end up without a checksum are listed. The page then shows
   "The checksum is published with the release" for them, which is honest but
   weak, so prefer fixing it at the source.

3. **Turn showcase mode off.** In `src/config/releases.ts`:

   ```ts
   export const IS_SHOWCASE = false;
   ```

   Download clicks now go to GitHub, the "preview" note disappears, and the
   checksum disclosure shows each hash with a Copy button.

4. **Update the one test that expects showcase behaviour.** In
   `e2e/download.spec.ts`, the test "clicking Download in showcase mode stays put
   and says it is not published yet" no longer applies. Replace it with a check
   that the link's `href` points at `…/releases/download/vX.Y.Z/<file>`. Also add a
   test for the checksum Copy button, which only exists once hashes do.

5. **Check, then ship.**

   ```bash
   npm run lint && npm test && npm run build
   npm run e2e
   ```

   Then open `/download` on the preview and click each of the eight buttons
   against the real release. Anything that 404s is a file name that differs from
   the table above.

## What else is "showcase" and not just a flag

These are not changed by the steps above. Check them before you announce.

- **The legal pages** (`src/content/legal.ts`) are marked as drafts and need
  review by someone qualified.
- **Compliance with Google's terms.** The desktop repository's
  `TERMS_AND_COMPLIANCE.md` lists an open follow-up. The site only links to
  Google's terms and makes no compliance claim.
- **Version numbers.** The changelog says 1.1.0 while the desktop
  `package.json` says 0.1.0. Make them agree.
- **OS minimums** on the download page (`src/config/requirements.ts`) are not yet
  verified against the real builds.
- **The site domain.** `site.url` is `https://multigravity.app`, taken from the
  desktop configuration. It feeds canonical links, `sitemap.xml` and the social
  image, so correct it before the first deploy.
- **Pricing.** The structured data (`softwareApplication.ts`) deliberately has no
  `offers`. Add it when you decide how the app is priced.
- **Analytics and the newsletter** are off (`src/config/analytics.ts`,
  `newsletter.ts`). If you set an endpoint, also add its origin to `connect-src`
  in `src/config/securityHeaders.ts` and in `vercel.json`, or the browser will
  block the request.
