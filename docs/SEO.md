# Search engine optimisation

What is in the code, and what only you can do.

## In the code

- `src/config/seo.ts` holds the title, description and keywords of every page, the structured
  data (JSON-LD) and the function that writes them into each built HTML file. A test keeps the
  page list equal to the sitemap, and keeps titles unique and descriptions a sensible length.
- `npm run build` writes `dist/<page>.html` with the page's own tags, so crawlers do not need to
  run JavaScript. In the browser, `<Seo path="...">` keeps the same tags up to date as you navigate.
- `sitemap.xml`, `robots.txt` (both generated) and `public/llms.txt`.
- Only claim what the app does: the descriptions, FAQ and structured data are read by search
  engines, and a claim that is not true there is worse than no claim.

## Adding a page

1. Add it to `src/config/sitemap.ts` and to `pages` in `src/config/seo.ts`
   (title, description, keywords, heading).
2. Use `<Seo path="/your-page" />` in the page and one `<h1>`.
3. `npm test`: the SEO tests fail if the lists differ.

## Only you can do these

1. **Search Console:** add `https://multigravity.space` at search.google.com/search-console, copy
   the verification token into `site.seo.verification.google` in `src/config/site.ts`, deploy,
   verify, and submit `https://multigravity.space/sitemap.xml`. Then use "Request indexing" on
   the home and download pages. Do the same in Bing Webmaster Tools (`verification.bing`).
2. **Links to the site:** rankings depend most on other sites linking to yours. Put the URL in the
   releases repository README and description, and share releases where developers look (Hacker
   News, Reddit, Product Hunt, dev.to, X, LinkedIn, Antigravity communities). Once real
   accounts exist, add them to `site.social` and to `sameAs` in `seo.ts`.
3. **Time and content:** new sites take weeks to rank. Publish release notes for every version
   (they are indexed), and add pages for questions people ask, written from what the app does.
4. **Check:** after deploy, test `https://multigravity.space/` in Search Console's URL
   Inspection and Google's Rich Results Test.
