import { initial, slug } from "./src/data/site.ts";
import { writeFileSync } from "node:fs";
import { loadEnv } from "vite";
const base = (
  loadEnv("production", process.cwd()).VITE_SITE_URL || "http://localhost:5173"
).replace(/\/$/, "");
const paths = [
  "/",
  "/products",
  "/gallery","/about",
  "/contact",
  "/quote",
  "/privacy",
  "/terms",
  ...initial.categories.map((k) => "/products/" + slug(k)),
  ...initial.products.map((p) => "/product/" + p.id),
];
writeFileSync(
  "public/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((p) => "<url><loc>" + base + p + "</loc></url>").join("") +
    "</urlset>",
);
writeFileSync(
  "public/robots.txt",
  "User-agent: *\nDisallow: /admin\nDisallow: /cart\nSitemap: " +
    base +
    "/sitemap.xml\n",
);
