DR DHIRENDER KAUSHIK — ORM WEBSITE (CLOUDFLARE PAGES)

DESIGN
A distinct editorial / magazine style using warm ivory, charcoal, rust and teal. Responsive, animated and built with HTML, CSS and vanilla JavaScript. Original supplied profile image is included.

DEPLOY
1. Extract this ZIP.
2. Cloudflare Dashboard → Workers & Pages → Create application → Pages → Upload assets.
3. Upload the contents of this folder, not the ZIP. Keep index.html at the root and include assets/, blog/, admin/.
4. Deploy. No build command or framework is required.

BLOG PUBLISHING
Open https://YOUR-SITE.pages.dev/admin/ after deployment.
Fill in title, focus keyword, category, excerpt, meta description and article content.
Click Generate blog files. It downloads an article HTML file and a publish-notes file.
Upload the generated HTML into the website's /blog/ folder. Add the provided object to blog-data.js in the root folder. Commit/push or upload the updated site to Cloudflare Pages and redeploy.
IMPORTANT: This helper generates files locally. It is not an automatic online CMS and does not publish to the live site by itself. A real multi-user online CMS needs a backend / Git authentication integration.

SEO
Replace YOUR-DOMAIN.example in canonical URLs, robots.txt and sitemap.xml with the actual custom domain after connecting it.
Submit sitemap.xml in Google Search Console.
Review each factual claim and add source links for media / news coverage. Do not publish unverified claims, fabricated endorsements or keyword-stuffed content.

SITE PAGES
Home, About, Professional Profile, Research, Academic Contributions, Media & Updates, Blog, Contact.
