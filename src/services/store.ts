import { initial, photoProducts, type Site, type Inquiry } from "../data/site";
export const live = !!import.meta.env.VITE_FIREBASE_PROJECT_ID;
export const cloud = () => import("../firebase/api");
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function write(key: string, v: unknown) {
  localStorage.setItem(key, JSON.stringify(v));
}
export const getSite = async () => {
  const site: Site = live
    ? await (await cloud()).load()
    : read("site", initial);

  const uploaded = (v: string) =>
    /^data:image\/(webp|jpeg|png);base64,/.test(v) ||
    v.startsWith(
      "https://firebasestorage.googleapis.com/v0/b/" +
        import.meta.env.VITE_FIREBASE_STORAGE_BUCKET +
        "/",
    );
  const allowed = new Set(initial.products.map((p) => p.image));
  const items =
    site.photoVersion || !site.sample
      ? site.products
      : [
          ...photoProducts.filter(
            (p) =>
              !site.products.some((x) => x.id === p.id || x.code === p.code),
          ),
          ...site.products,
        ];
  const custom = site.banners.filter(
    (b) =>
      uploaded(b.image) || initial.banners.some((x) => x.image === b.image),
  );
  return {
    ...site,
    photoVersion: 2,
    company: {
      ...site.company,
      about:
        site.company.about ===
        "Your One-Stop Solution for Everyday Business Supplies."
          ? initial.company.about
          : site.company.about,
    },
    products: items.map((p) => {
      const seed = initial.products.find((x) => x.id === p.id);
      return {
        ...p,
        image:
          allowed.has(p.image) || uploaded(p.image)
            ? p.image
            : seed?.image || "/review.svg",
        description:
          seed &&
          site.photoVersion !== 2 &&
          p.description.startsWith(p.name + " for ")
            ? seed.description
            : p.description,
      };
    }),
    banners: custom.length ? custom : initial.banners,
  };
};
export const saveSite = async (s: Site) =>
  live ? (await cloud()).save(s) : write("site", s);
export const inbox = async () =>
  live ? (await cloud()).list() : read<Inquiry[]>("inbox", []);
export async function send(details: string) {
  if (live) return (await cloud()).send(details);
  write("inbox", [
    {
      id: crypto.randomUUID(),
      details,
      date: new Date().toISOString(),
      closed: false,
    },
    ...(await inbox()),
  ]);
}
