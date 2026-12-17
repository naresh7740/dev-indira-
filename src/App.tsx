import { Gallery, PageBanner } from "./pages/Photos";
import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import {
  Link,
  NavLink,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  ArrowUp,
  Globe,
  ChevronDown,
} from "lucide-react";
import { Context } from "./context/shop";
import { initial, slug, type Product } from "./data/site";
import { read, write, getSite } from "./services/store";
import { lines, whatsapp, type Cart } from "./utils/cart";
import { translate } from "./translations";
import { Home, About, Contact, Legal, Missing } from "./pages/Home";
import { Catalog, Detail } from "./pages/Catalog";
import { Checkout } from "./pages/Checkout";
import { seo } from "./hooks/seo";
const Admin = lazy(() => import("./admin/Admin"));
export function Chat() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path
        d="M12 1a11 11 0 0 0-9.6 16.4L1 23l5.8-1.5A11 11 0 1 0 12 1m0 2a9 9 0 1 1-5 16.5l-3.3.9.9-3.3A9 9 0 0 1 12 3M8 7q-3 2 0 6t7 4q3-.5 2-3l-2.5-1-1.4 1.5q-3-1.4-4-4L10.3 9 9 7Z"
        fillRule="evenodd"
      />
    </svg>
  );
}
export default function App() {
  const [s, setSite] = useState(initial),
    [ready, setReady] = useState(false),
    [error, fail] = useState(false);
  const [lang, setLang] = useState(read<number>("lang", 0)),
    [cart, set] = useState<Cart>(read("cart", {})),
    [menu, toggle] = useState(false),
    [q, search] = useState(""),
    [up, show] = useState(false);
  const loc = useLocation(),
    navigate = useNavigate(),
    c = s.company,
    t = (v: string) => translate(v, lang),
    wa = (msg = "") =>
      whatsapp(
        c.whatsapp,
        msg ||
          "Hello " + c.name + ", I would like to enquire about your products.",
      );
  useEffect(() => {
    getSite()
      .then((v) => {
        setSite(v);
        setReady(true);
      })
      .catch(() => fail(true));
    const scroll = () => show(scrollY > 500);
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useLayoutEffect(() => {
    toggle(false);
    search("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [loc]);
  useEffect(() => {
    document.documentElement.lang = ["en", "hi", "ta"][lang];
    seo(s, loc.pathname, t);
  }, [s, loc, lang]);
  function update(p?: Product, n = 0, add = false) {
    const next = p ? { ...cart, [p.id]: n + (add ? cart[p.id] || 0 : 0) } : {};
    write("cart", next);
    set(next);
    if (add) navigate("/cart");
  }
  const count = lines(s.products, cart).reduce((a, p) => a + p.qty, 0);
  const nav = [
    ["/", "Home"],
    ["/about", "About Us"],
    ["/products", "Products"],
    ["/gallery", "Gallery"],
    ["/contact", "Contact Us"],
  ];
  const logo = (
    <Link className="brand" to="/">
      <img src="/images/logo.png" alt={c.name} width="230" />
    </Link>
  );
  if (error)
    return (
      <main>
        Catalogue unavailable.{" "}
        <button onClick={() => location.reload()}>Retry</button>
      </main>
    );
  if (!ready) return <div className="animate-pulse h-96 bg-sky-50" />;
  return (
    <Context.Provider value={{ s, setSite, t, cart, update, wa }}>
      <header>
        <div className="wrap bar">
          {logo}
          <nav id="primary-menu" className={menu ? "open" : ""}>
            {nav.map(([url, label]) => (
              <div key={url}>
                <NavLink to={url} onClick={() => toggle(false)}>
                  {t(label)}
                  {url === "/products" && <ChevronDown size={14} />}
                </NavLink>
                {url === "/products" && (
                  <aside>
                    {s.categories.map((k) => (
                      <Link key={k} to={"/products/" + slug(k)}>
                        {t(k)}
                      </Link>
                    ))}
                  </aside>
                )}
              </div>
            ))}
          </nav>
          <div className="header-tools">
            <form
              className="search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                navigate("/products?q=" + encodeURIComponent(q.trim()));
              }}
            >
              <Search size={19} />
              <input
                aria-label={t("Search products")}
                placeholder={t("Search products") + "..."}
                value={q}
                onChange={(e) => search(e.target.value)}
              />
              {q && (
                <aside>
                  {s.products
                    .filter((p) =>
                      (p.name + p.code + t(p.category))
                        .toLowerCase()
                        .includes(q.toLowerCase()),
                    )
                    .slice(0, 5)
                    .map((p) => (
                      <Link key={p.id} to={"/product/" + p.id}>
                        {p.name}
                      </Link>
                    ))}
                  <button>{t("All Products")} →</button>
                </aside>
              )}
            </form>
            <label className="language">
              <Globe size={15} />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => {
                  setLang(+e.target.value);
                  write("lang", +e.target.value);
                }}
              >
                {["English", "हिन्दी", "தமிழ்"].map((l, i) => (
                  <option key={l} value={i}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Link aria-label={t("Shopping Cart")} className="cart" to="/cart">
            <ShoppingCart />
            <b>{count}</b>
          </Link>

          <Link to="/quote" className="btn quote">
            {t("Request Quote")}
          </Link>
          <button
            className="hamb"
              aria-controls="primary-menu"
              aria-expanded={menu}
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {["/products", "/about", "/contact", "/gallery"].includes(
        loc.pathname,
      ) && (
        <PageBanner
          title={t(
            (
              {
                "/products": "Our Products",
                "/about": "About Us",
                "/contact": "Contact Us",
                "/gallery": "Our Gallery",
              } as Record<string, string>
            )[loc.pathname],
          )}
        />
      )}
      <Suspense fallback={<div className="h-96 animate-pulse bg-sky-50" />}>
        <Routes>
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/" element={<Home />} />
          <Route
            path="/about"
            element={
              <main>
                <About />
              </main>
            }
          />
          <Route
            path="/products/:category?"
            element={<Catalog key={loc.pathname + loc.search} />}
          />
          <Route path="/product/:id" element={<Detail key={loc.pathname} />} />
          <Route path="/cart" element={<Checkout />} />
          <Route path="/quote" element={<Checkout quote />} />
          <Route
            path="/contact"
            element={
              <main>
                <Contact form />
              </main>
            }
          />
          <Route path="/admin/*" element={<Admin />} />
          {["privacy", "terms"].map((k) => (
            <Route
              key={k}
              path={"/" + k}
              element={<Legal privacy={k === "privacy"} />}
            />
          ))}
          <Route path="*" element={<Missing />} />
        </Routes>
      </Suspense>
      <footer>
        <div className="wrap grid md:grid-cols-3 gap-8">
          <div>
            <Link className="brand" to="/">
              <img width="230" src="/images/logo.png" alt={c.name} />
            </Link>
            <p>{t(c.about)}</p>
            <Link to="/quote">{t("Request Quote")}</Link>
          </div>
          <div>
            {nav.map(([url, l]) => (
              <Link key={url} to={url}>
                {t(l)}
              </Link>
            ))}
          </div>
          <div>
            <strong className="text-base text-white">{c.name}</strong>
            <p>{c.address}</p>
            <a href={"tel:" + c.office}>{c.office}</a>
            <a href={"tel:" + c.mobile}>{c.mobile}</a>
            <a href={"mailto:" + c.email}>{c.email}</a>
          </div>
        </div>
        <div className="wrap flex gap-5 flex-wrap justify-end text-right pr-16 xl:pr-4 border-t border-white/20 pt-5">
          <span className="mr-auto text-left">© 2026 {c.name}</span>
          <span>All Rights Reserved.</span>
          <Link to="/privacy">{t("Privacy Policy")}</Link>
          <Link to="/terms">{t("Terms and Conditions")}</Link>
          <a href="/THIRD_PARTY_NOTICES.txt">Licenses</a>
        </div>
      </footer>
      <div className="float">
        {up && (
          <button
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <ArrowUp />
          </button>
        )}
        <a href={wa()} aria-label="WhatsApp" target="_blank" rel="noreferrer">
          <Chat />
        </a>
      </div>
    </Context.Provider>
  );
}
