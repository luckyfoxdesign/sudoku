export const prerender = true;

export async function GET() {
  const baseUrl = "https://sudoku-playgame.com";
  const pages = ["/en/", "/ru/"]; // Все языковые версии

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
	${pages
    .map(
      (page) => `
	<url>
		<loc>${baseUrl}${page}</loc>
		<lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
		<changefreq>weekly</changefreq>
		<priority>${page === "/en/" ? "1.0" : "0.9"}</priority>
		<xhtml:link rel="alternate" hreflang="en" href="${baseUrl}/en/"/>
		<xhtml:link rel="alternate" hreflang="ru" href="${baseUrl}/ru/"/>
	</url>`,
    )
    .join("")}
</urlset>`.trim();

  return new Response(sitemap, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "max-age=0, s-maxage=3600",
    },
  });
}
