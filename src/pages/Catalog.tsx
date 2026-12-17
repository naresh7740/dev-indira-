import { useRef, useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { Eye, X, LayoutGrid, List, ShoppingCart } from "lucide-react";
import { slug, type Product } from "../data/site";
import { useShop } from "../context/shop";
import { read, write } from "../services/store";
import { Missing } from "./Home";
export function Sample() {
  const { s, t } = useShop();
  return s.sample ? (
    <p>
      {t("Sample catalogue · Confirm availability and specifications with us.")}
    </p>
  ) : null;
}
export function Price({ p }: { p: Product }) {
  const { t } = useShop();
  return (
    <b className="text-teal-700">
      {p.price ? "₹" + p.price : t("Get Best Price")}
    </b>
  );
}
export function Cards({
  items,
  list = false,
}: {
  items: Product[];
  list?: boolean;
}) {
  const { t, update, wa } = useShop(),
    dialog = useRef<HTMLDialogElement>(null),
    [item, pick] = useState<Product>();
  return (
    <>
      <div className={list ? "cards rows" : "cards"}>
        {items.map((p) => (
          <article key={p.id}>
            <Link className="cardBody" to={"/product/" + p.id}>
              <img alt={p.name} loading="lazy" src={p.image} />
              <div>
                <small>{t(p.category)}</small>
                <h3>{p.name}</h3>
              </div>
            </Link>
            <button
              className="peek"
              aria-label={t("Quick view") + " " + p.name}
              title={t("Quick view")}
              onClick={() => {
                pick(p);
                dialog.current?.showModal();
              }}
            >
              <Eye size={18} />
            </button>
            <div className="between buy">
              <Link to={"/quote?item=" + p.id} className="textLink">
                <Price p={p} />
              </Link>
              <button
                disabled={p.stock === "Out of stock"}
                onClick={() => update(p, p.moq, true)}
                aria-label={t("Add to Cart") + " " + p.name}
              >
                <ShoppingCart size={17} />
              </button>
            </div>
          </article>
        ))}
      </div>
      <dialog ref={dialog} className="quick">
        <button aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        {item && (
          <>
            <img src={item.image} alt={item.name} />
            <h3>{item.name}</h3>
            <p>{t(item.description)}</p>
            <div className="actions">
              <Link className="btn" to={"/product/" + item.id}>
                {t("Product details")}
              </Link>
              <Link className="textLink" to={"/quote?item=" + item.id}>
                {t("Get Best Price")}
              </Link>
              <a
                className="textLink"
                href={wa("Please quote for " + item.name + " " + item.code)}
              >
                {t("WhatsApp Enquiry")}
              </a>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
export function Catalog() {
  const { s, t } = useShop(),
    { category } = useParams(),
    nav = useNavigate(),
    [params] = useSearchParams();
  const cat = s.categories.find((k) => slug(k) === category);
  const [q, search] = useState(params.get("q") || ""),
    [price, filter] = useState(""),
    [order, sort] = useState(""),
    [list, view] = useState(false),
    [page, set] = useState(0);
  if (category && !cat) return <Missing />;
  const result = s.products.filter(
    (p) =>
      (!cat || cat === p.category) &&
      (p.name + " " + p.code + " " + p.brand + " " + t(p.category))
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (!price ||
        (price === "quote"
          ? !p.price
          : p.price && (price === "low" ? +p.price < 500 : +p.price >= 500))),
  );
  if (!order)
    result.sort(
      (a, b) =>
        Number(a.image === "/review.svg") - Number(b.image === "/review.svg"),
    );
  if (order)
    result.sort((a, b) =>
      order === "name"
        ? a.name.localeCompare(b.name)
        : !a.price || !b.price
          ? Number(!a.price) - Number(!b.price)
          : (+a.price - +b.price) * (order === "asc" ? 1 : -1),
    );
  const recent = read<string[]>("recent", []);
  return (
    <main className="catalog">
      <div className="side">
        <h3>{t("Our Product Categories")}</h3>
        {["", ...s.categories].map((k) => (
          <Link
            key={k}
            className={k === (cat || "") ? "selected" : ""}
            to={k ? "/products/" + slug(k) : "/products"}
          >
            {t(k || "All Products")}
          </Link>
        ))}
        <Link to="/quote" className="btn">
          {t("Request Quote")}
        </Link>
      </div>
      <div className="results">
        {cat && <h2>{t(cat)}</h2>}
        <Sample />
        <div className="actions filters" onChange={() => set(0)}>
          <input
            placeholder={t("Search products")}
            aria-label={t("Search products")}
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <select
            className="mobileFilter"
            aria-label="Category"
            value={category || ""}
            onChange={(e) => nav("/products/" + e.target.value)}
          >
            <option value="">{t("All Products")}</option>
            {s.categories.map((k) => (
              <option value={slug(k)} key={k}>
                {t(k)}
              </option>
            ))}
          </select>
          <select
            aria-label="Price"
            value={price}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">{t("All prices")}</option>
            <option value="quote">{t("Get Best Price")}</option>
            <option value="low">&lt; ₹500</option>
            <option value="high">₹500+</option>
          </select>
          <select
            aria-label="Sort"
            value={order}
            onChange={(e) => sort(e.target.value)}
          >
            <option value="">{t("Sort")}</option>
            <option value="name">A–Z</option>
            <option value="asc">₹ ↑</option>
            <option value="desc">₹ ↓</option>
          </select>
          <button aria-label="Grid" onClick={() => view(false)}>
            <LayoutGrid />
          </button>
          <button aria-label="List" onClick={() => view(true)}>
            <List />
          </button>
        </div>
        {!result.length && t("No products found")}
        <Cards items={result.slice(page * 32, page * 32 + 32)} list={list} />
        <div className="actions">
          {Array.from({ length: Math.ceil(result.length / 32) }, (_, j) => (
            <button
              className={j === page ? "btn" : "p-3"}
              key={j}
              onClick={() => {
                set(j);
                window.scrollTo(0, 0);
              }}
            >
              {j + 1}
            </button>
          ))}
        </div>
        {!!recent.length && (
          <section>
            <h2>{t("Recently viewed")}</h2>
            <Cards items={s.products.filter((p) => recent.includes(p.id))} />
          </section>
        )}
      </div>
    </main>
  );
}
export function Quantity({
  min,
  value,
  set,
}: {
  min: number;
  value: number;
  set: (n: number) => void;
}) {
  return (
    <div className="qty">
      <button
        type="button"
        disabled={value <= min}
        onClick={() => set(value - 1)}
      >
        −
      </button>
      <input
        aria-label="Quantity"
        type="number"
        min={min}
        key={value}
        defaultValue={value}
        onBlur={(e) => {
          const n = Math.max(min, Math.floor(+e.target.value));
          e.target.value = String(n);
          set(n);
        }}
      />
      <button type="button" onClick={() => set(value + 1)}>
        +
      </button>
    </div>
  );
}
export function Detail() {
  const { s, t, update, wa } = useShop(),
    { id } = useParams(),
    p = s.products.find((k) => k.id === id),
    [n, set] = useState(p?.moq || 1),
    [zoom, toggle] = useState(false);
  useEffect(() => {
    if (p)
      write(
        "recent",
        [p.id, ...read<string[]>("recent", []).filter((k) => k !== id)].slice(
          0,
          4,
        ),
      );
  }, [id, p]);
  if (!p) return <Missing />;
  return (
    <main>
      <Sample />
      <div className="grid md:grid-cols-2 gap-9">
        <button
          className="zoom"
          aria-label="Zoom"
          onClick={() => toggle(!zoom)}
        >
          <img className={zoom ? "scale-150" : ""} alt={p.name} src={p.image} />
        </button>
        <div>
          <Link to={"/products/" + slug(p.category)}>{t(p.category)}</Link>
          <h2>{p.name}</h2>
          <Link className="textLink" to={"/quote?item=" + p.id}>
            <Price p={p} />
          </Link>
          <p>{t(p.description)}</p>
          {Object.entries({
            "Product code": p.code,
            Brand: p.brand,
            Size: p.size,
            Packaging: p.packaging,
            "Minimum quantity": p.moq,
            Stock: t(p.stock),
          }).map(([k, v]) => (
            <div className="between border-b border-slate-100 py-2" key={k}>
              {t(k)}
              <b>{v || t("Ask")}</b>
            </div>
          ))}
          <div className="actions">
            <Quantity min={p.moq} value={n} set={set} />
            <button
              className="btn"
              disabled={p.stock === "Out of stock"}
              onClick={() => update(p, n, true)}
            >
              {t("Add to Cart")}
            </button>
            <Link
              to={"/quote?item=" + p.id + "&qty=" + n}
              className="btn outlineBtn"
            >
              {t("Request Quote")}
            </Link>
            <a
              className="textLink"
              href={wa(
                "Please quote for " + p.name + " (" + p.code + ") × " + n,
              )}
            >
              {t("WhatsApp Enquiry")}
            </a>
          </div>
        </div>
      </div>
      <section>
        <h2>{t("Related products")}</h2>
        <Cards
          items={s.products
            .filter((k) => k.category === p.category && k !== p)
            .slice(0, 4)}
        />
      </section>
    </main>
  );
}
