import { useState } from "react";
import { useShop } from "../context/shop";
import { initial, slug, type Inquiry, type Product } from "../data/site";
import { write, inbox, cloud, live, saveSite } from "../services/store";
export default function Admin() {
  const { s, setSite } = useShop(),
    [active, enter] = useState(false),
    [messages, set] = useState<Inquiry[]>([]),
    [p, edit] = useState<Product>(),
    [tab, choose] = useState("Products"),
    [notice, report] = useState(""),
    [busy, wait] = useState(false);
  async function run(fn: () => Promise<void>) {
    wait(true);
    report("");
    try {
      await fn();
    } catch (e) {
      report(String(e));
    } finally {
      wait(false);
    }
  }
  async function save(change: Partial<typeof s>) {
    const next = { ...s, ...change };
    await saveSite(next);
    setSite(next);
    report("Saved");
    edit(undefined);
  }
  async function upload(f: File) {
    if (!f.size) return "";
    if (
      f.size >= 5000000 ||
      !["image/png", "image/jpeg", "image/webp"].includes(f.type)
    )
      throw Error("Use PNG, JPEG or WebP under 5 MB");
    if (live) return (await cloud()).upload(f);
    const canvas = document.createElement("canvas"),
      img = await createImageBitmap(f),
      ratio = Math.min(1, 1400 / img.width);
    canvas.width = img.width * ratio;
    canvas.height = img.height * ratio;
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.85);
  }
  function fields(obj: Record<string, unknown>) {
    return Object.entries(obj).map(([k, v]) =>
      ["id", "category", "stock"].includes(k) ? null : (
        <label key={k}>
          {k}
          {k === "image" ? (
            <>
              <small>Upload only photos cleared for commercial use.</small>
              <img width="105" src={String(v)} />
              <input
                type="file"
                name={k}
                accept="image/png,image/jpeg,image/webp"
              />
            </>
          ) : typeof v === "boolean" ? (
            <input type="checkbox" name={k} defaultChecked={v} />
          ) : (
            <input
              name={k}
              required={!["brand", "size", "packaging", "price"].includes(k)}
              defaultValue={String(v)}
              type={
                ["price", "moq"].includes(k)
                  ? "number"
                  : k === "email"
                    ? "email"
                    : "text"
              }
              min={k === "moq" ? 1 : 0}
              step={k === "price" ? 0.01 : 1}
            />
          )}
        </label>
      ),
    );
  }
  async function manage(q: Inquiry, remove = false) {
    if (remove && !confirm("Delete enquiry?")) return;
    if (live) await (await cloud()).change(q, remove);
    else
      write(
        "inbox",
        messages.flatMap((x) =>
          x !== q ? [x] : remove ? [] : [{ ...x, closed: !x.closed }],
        ),
      );
    set(await inbox());
  }
  function csv() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          "\ufeffDate,Details,Closed\r\n" +
            messages
              .map((q) =>
                [q.date, q.details, q.closed]
                  .map(
                    (v) =>
                      '"' +
                      String(v)
                        .replace(/^([=+@-])/, "'$1")
                        .replaceAll('"', '""') +
                      '"',
                  )
                  .join(","),
              )
              .join("\r\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = "enquiries.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <main className="admin">
      <h2>Admin {active ? "dashboard" : "login"}</h2>
      {!live && (
        <p>
          Local demo · All changes and enquiries stay in this browser. Use
          sample details only.
        </p>
      )}
      <strong role="status">{notice}</strong>
      <fieldset disabled={busy}>
        {!active ? (
          <form
            className="panel"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(async () => {
                if (live)
                  await (
                    await cloud()
                  ).login(String(f.get("email")), String(f.get("password")));
                set(await inbox());
                enter(true);
              });
            }}
          >
            {live && (
              <>
                <input name="email" type="email" placeholder="Email" required />
                <input
                  name="password"
                  type="password"
                  placeholder="Password"
                  required
                />
              </>
            )}
            <button className="btn">
              {live ? "Login" : "Open local demo"}
            </button>
          </form>
        ) : (
          <>
            <h3>
              {s.products.length} products · {s.categories.length} categories ·{" "}
              {messages.length} enquiries
            </h3>
            <div className="actions">
              {[
                "Products",
                "Categories",
                "Company",
                "Banners",
                "Enquiries",
              ].map((k) => (
                <button
                  className={tab === k ? "btn" : ""}
                  key={k}
                  onClick={() => {
                    choose(k);
                    report("");
                    edit(undefined);
                    if (k === "Enquiries") run(async () => set(await inbox()));
                  }}
                >
                  {k}
                </button>
              ))}
              <button
                onClick={() =>
                  run(async () => {
                    if (live) await (await cloud()).logout();
                    enter(false);
                    set([]);
                    edit(undefined);
                    choose("Products");
                  })
                }
              >
                Logout
              </button>
            </div>
            {tab === "Company" && (
              <form
                className="panel"
                onSubmit={(e) => {
                  e.preventDefault();
                  const company = Object.fromEntries(
                    new FormData(e.currentTarget),
                  ) as typeof s.company;
                  run(() => save({ company }));
                }}
              >
                {fields(s.company)}
                <button>Save company</button>
              </form>
            )}
            {tab === "Categories" &&
              [...s.categories, ""].map((k, i) => (
                <form
                  className="basket"
                  key={k}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const name = String(
                      new FormData(e.currentTarget).get("category"),
                    ).trim();
                    if (
                      !name ||
                      s.categories.some(
                        (v, j) => i !== j && slug(v) === slug(name),
                      )
                    )
                      return report("Use a unique category");
                    const categories = [...s.categories];
                    categories[i] = name;
                    e.currentTarget.reset();
                    run(() =>
                      save({
                        categories,
                        products: s.products.map((p) =>
                          p.category === k ? { ...p, category: name } : p,
                        ),
                      }),
                    );
                  }}
                >
                  <input name="category" defaultValue={k} required />
                  <button>{k ? "Rename" : "Add category"}</button>
                  {k && s.categories.length > 1 && (
                    <button
                      type="button"
                      disabled={s.products.some((p) => p.category === k)}
                      onClick={() =>
                        confirm("Delete empty category?") &&
                        run(() =>
                          save({
                            categories: s.categories.filter((v) => v !== k),
                          }),
                        )
                      }
                    >
                      Delete
                    </button>
                  )}
                </form>
              ))}
            {tab === "Banners" &&
              [
                ...s.banners,
                {
                  ...initial.banners[0],
                  heading: "",
                  accent: "",
                  description: "",
                },
              ].map((b, i) => (
                <form
                  key={i + b.heading}
                  className="panel mb-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    run(async () => {
                      const banners = [...s.banners];
                      banners[i] = {
                        heading: String(f.get("heading")),
                        accent: String(f.get("accent")),
                        description: String(f.get("description")),
                        image:
                          (await upload(f.get("image") as File)) || b.image,
                      };
                      await save({ banners });
                    });
                  }}
                >
                  {fields(b)}
                  <button>{b.heading ? "Save" : "Add banner"}</button>
                  {b.heading && s.banners.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        confirm("Delete banner?") &&
                        run(() =>
                          save({ banners: s.banners.filter((x) => x !== b) }),
                        )
                      }
                    >
                      Delete
                    </button>
                  )}
                </form>
              ))}
            {tab === "Enquiries" && (
              <>
                <button onClick={csv}>Export CSV</button>
                {messages.map((q) => (
                  <div className="panel my-3" key={q.id}>
                    {q.date}
                    <pre className="whitespace-pre-wrap">{q.details}</pre>
                    <button onClick={() => run(() => manage(q))}>
                      {q.closed ? "Reopen" : "Close"}
                    </button>
                    <button onClick={() => run(() => manage(q, true))}>
                      Delete
                    </button>
                  </div>
                ))}
              </>
            )}
            {tab === "Products" &&
              (p ? (
                <form
                  className="panel"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    run(async () => {
                      const id = p.id || slug(String(f.get("name")));
                      if (
                        s.products.some(
                          (x) =>
                            x.id !== p.id &&
                            (x.id === id || x.code === f.get("code")),
                        )
                      )
                        throw Error("Duplicate code or URL");
                      const item = {
                        ...p,
                        ...Object.fromEntries(f),
                        id,
                        moq: Number(f.get("moq")),
                        featured: f.has("featured"),
                        image:
                          (await upload(f.get("image") as File)) || p.image,
                      } as Product;
                      await save({
                        products: p.id
                          ? s.products.map((x) => (x.id === id ? item : x))
                          : [item, ...s.products],
                      });
                    });
                  }}
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    {fields(p)}
                    <label>
                      Category
                      <select name="category" defaultValue={p.category}>
                        {s.categories.map((k) => (
                          <option key={k}>{k}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Stock
                      <select name="stock" defaultValue={p.stock}>
                        {["Ask", "In stock", "Out of stock"].map((k) => (
                          <option key={k}>{k}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <button className="btn">Save product</button>
                  <button type="button" onClick={() => edit(undefined)}>
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <button
                    className="btn"
                    onClick={() =>
                      edit({
                        ...initial.products[0],
                        name: "",
                        category: s.categories[0],
                        image: "/review.svg",
                        id: "",
                        code: "",
                        description: "",
                        size: "",
                        featured: false,
                      })
                    }
                  >
                    Add product
                  </button>
                  <label>
                    <input
                      type="checkbox"
                      checked={s.sample}
                      onChange={() => run(() => save({ sample: !s.sample }))}
                    />{" "}
                    Show sample catalogue notice
                  </label>
                  {s.products.map((x) => (
                    <div className="basket" key={x.id}>
                      <img width="48" src={x.image} alt="" />
                      <strong className="grow">
                        {x.name}{" "}
                        {x.image === "/review.svg" && (
                          <small> · Photo needs owner review</small>
                        )}{" "}
                        {x.featured ? "★" : ""}
                      </strong>
                      <button
                        onClick={() => {
                          edit(x);
                          window.scrollTo(0, 0);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          confirm("Delete " + x.name + "?") &&
                          run(() =>
                            save({
                              products: s.products.filter((y) => x !== y),
                            }),
                          )
                        }
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </>
              ))}
          </>
        )}
      </fieldset>
    </main>
  );
}
