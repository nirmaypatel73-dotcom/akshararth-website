# Akshararth website

The public review site at [akshararth-website.netlify.app](https://akshararth-website.netlify.app/) builds from this React and Vite project. The separate Akshararth_Multipage_Netlify_Demo folder retains the previous five-page snapshot.

## Run locally

Use Node.js 22.12+ in this folder.

```sh
npm ci
npm run dev
```

Run `npm test` to build the site and check the generated HTML, page metadata, navigation, sitemap, aliases, asset paths and internal links. Use `npm run preview` to inspect the build. Serve the generated `dist/` folder at the domain root.

## Update the copy

Edit `content.md`. Keep the two-digit page IDs and heading structure. Each page header specifies the navigation group, label and permanent path. Internal links reference the corresponding page ID. The final contact link supplies the page action. The original document's directory, publishing instructions and sequential reading links are excluded.

`content.js` parses the Markdown and validates page references. `vite.config.js` renders the React components to a separate HTML file for each route. The browser hydrates those pages for interaction. Restart the dev server after editing the Markdown. The build generates .pages and dist, so make changes in src or content.md.

Home, About and Contact keep their addresses. The old /services/ and /who-we-serve/ links still load the corresponding pages. src/main.js maps old section bookmarks. The site has a dedicated 404 page.

## Demo scope

The site has no backend, editor or analytics. The contact form prepares a draft in the visitor’s mail app after validation and consent. The visitor must send it there. The website never confirms delivery or saves the form contents. Do not enter identity documents, financial records, passwords or OTPs.

The demo stays noindex. Before a separate company launch, confirm the domain, the privacy notice, specialist services and the enquiry delivery method with the company. Set CANONICAL_ORIGIN to the approved HTTPS origin for canonical URLs and the sitemap and review indexing in index.html. Live delivery would require a configured endpoint and verified receipt.

The existing blue, orange and white palette, SVG icons, custom cursor, keyboard focus styles, mobile process rail and reduced-motion support are retained. Poppins is bundled locally. Recoleta Alt is used for keywords when installed, with Poppins as the fallback. The photographs are local copies of the existing Unsplash images.
