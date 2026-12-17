import { slug, type Site } from "../data/site";
export function seo(s: Site, path: string, t: (v: string) => string) {
  const c = s.company,
    p = s.products.find((x) => path === "/product/" + x.id),
    category = s.categories.find((x) => path === "/products/" + slug(x));
  const pages: Record<string, string> = {
    "/": "Workplace supplies",
    "/products": "All Products",
    "/gallery": "Our Gallery",
    "/about": "About Us",
    "/cart": "Shopping Cart",
    "/contact": "Contact Us",
    "/quote": "Request Quote",
    "/admin": "Admin",
    "/privacy": "Privacy Policy",
    "/terms": "Terms and Conditions",
  };
  const title =
    t(p?.name || category || pages[path] || "Page not found") +
    " | " +
    c.name +
    " Chennai";
  const description =
    p?.description ||
    title +
      ". " +
      t(c.about) +
      " Request pricing and pack details from " +
      c.person +
      ".";
  const url = new URL(path, location.origin).href,
    image = new URL(p?.image || s.banners[0].image, location.origin).href;
  document.title = title;
  document
    .querySelector("meta[name=description]")!
    .setAttribute("content", description);
  Object.entries({ title, description, url, image }).forEach(([k, v]) =>
    document
      .querySelector('meta[property="og:' + k + '"]')!
      .setAttribute("content", v),
  );
  document.getElementById("schema")!.textContent = JSON.stringify({
    "@context": "https://schema.org",
    url,
    image,
    ...(p
      ? {
          "@type": "Product",
          name: p.name,
          description,
          sku: p.code,
          ...(p.price && !s.sample
            ? {
                offers: {
                  "@type": "Offer",
                  priceCurrency: "INR",
                  price: p.price,
                  url,
                },
              }
            : {}),
        }
      : {
          "@type": "LocalBusiness",
          name: c.name,
          address: c.address,
          telephone: c.mobile,
          email: c.email,
        }),
  });
}
