import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { useShop } from "../context/shop";
import { live, send } from "../services/store";
import { lines, total } from "../utils/cart";
import { Price, Quantity, Sample } from "./Catalog";
export function Checkout({ quote = false }: { quote?: boolean }) {
  const { s, t, cart, update } = useShop(),
    [params] = useSearchParams(),
    id = quote ? params.get("item") : null;
  const items = lines(
    s.products,
    id ? { [id]: Number(params.get("qty")) || 1 } : cart,
  );
  return (
    <main>
      <h2>{t(quote ? "Request Quote" : "Shopping Cart")}</h2>
      <Sample />
      {items.map((p) => (
        <div className="basket" key={p.id}>
          <img width="70" src={p.image} alt="" />
          <Link className="grow" to={"/product/" + p.id}>
            {p.name}
            <br />
            <Price p={p} />
          </Link>
          {p.stock === "Out of stock" && t(p.stock)}
          {quote ? (
            "× " + p.qty
          ) : (
            <>
              <Quantity min={p.moq} value={p.qty} set={(n) => update(p, n)} />
              <button aria-label={t("Remove")} onClick={() => update(p)}>
                <Trash2 />
              </button>
            </>
          )}
        </div>
      ))}
      {!!items.length && (
        <div className="between my-5">
          <b>
            {t("Priced subtotal")} ₹{total(items).toFixed(2)}{" "}
            {items.some((p) => !p.price) && " + " + t("Quote pending")}
          </b>
          {!quote && (
            <button onClick={() => update()}>{t("Clear cart")}</button>
          )}
        </div>
      )}
      {!items.length && !quote && <p>{t("Cart is empty")}</p>}
      <Link to="/products" className="textLink">
        {t("Explore Products")} →
      </Link>
      {(quote || !!items.length) && (
        <Enquiry
          checkout
          cartOnly={!quote}
          products={items
            .map(
              (p, i) =>
                i +
                1 +
                ". " +
                p.name +
                " (" +
                p.code +
                ") × " +
                p.qty +
                " " +
                p.packaging +
                (p.price ? " @ ₹" + p.price : ""),
            )
            .join("\n")}
        />
      )}
    </main>
  );
}
export function Enquiry({
  checkout = false,
  cartOnly = false,
  products = "",
}: {
  checkout?: boolean;
  cartOnly?: boolean;
  products?: string;
}) {
  const { t, s, wa } = useShop(),
    [status, set] = useState(""),
    [busy, wait] = useState(false);
  const fields = cartOnly
    ? ["Full Name", "Mobile Number", "City", "PIN Code"]
    : [
        "Full Name",
        "Company Name",
        "Mobile Number",
        "Email Address",
        ...(checkout ? ["Delivery Address", "City", "PIN Code"] : []),
      ];
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Array.from(new FormData(e.currentTarget))
      .map(([k, v]) => k + ": " + v)
      .join("\n");
    const msg =
      "Hello " +
      s.company.name +
      ",\n\n" +
      (checkout
        ? "I would like to request a quotation."
        : "I have an enquiry.") +
      "\n" +
      data +
      (products ? "\nProducts Required:\n" + products : "") +
      "\nPlease share your best price and availability.\nThank you.";
    if ((e.nativeEvent as SubmitEvent).submitter?.id === "wa") {
      window.open(wa(msg), "_blank", "noopener,noreferrer");
      set("Confirm and send in WhatsApp.");
      return;
    }
    wait(true);
    try {
      await send(msg);
      set(
        live ? "Enquiry received." : "Saved on this device only. Nothing sent.",
      );
    } catch {
      set("Could not save. Please call us.");
    } finally {
      wait(false);
    }
  }
  return (
    <form className="panel mt-9" onSubmit={submit}>
      <h3>{t("Enquiry")}</h3>
      {!live && (
        <p>
          {t("Local demo")} · {t("Saved on this device only. Nothing sent.")}
        </p>
      )}
      <div className="grid sm:grid-cols-2 gap-4 my-5">
        {fields.map((k) => (
          <label key={k}>
            {t(k)}
            {["Full Name", "Mobile Number"].includes(k) && " *"}
            <input
              name={k}
              maxLength={180}
              required={["Full Name", "Mobile Number"].includes(k)}
              type={
                k === "Email Address"
                  ? "email"
                  : k === "Mobile Number"
                    ? "tel"
                    : "text"
              }
              pattern={
                k === "Mobile Number"
                  ? "(?:[+]91[ ]?)?[6-9][0-9]{9}"
                  : k === "PIN Code"
                    ? "[1-9][0-9]{5}"
                    : k === "Full Name"
                      ? ".*[^ ].*"
                      : undefined
              }
              placeholder={k === "Mobile Number" ? "9XXXXXXXXX" : ""}
            />
          </label>
        ))}
      </div>
      {!cartOnly && (
        <label>
          {t("Additional Notes")}
          {!products && " *"}
          <textarea
            name="Additional Notes"
            required={!products}
            maxLength={2000}
          />
        </label>
      )}
      <div className="actions">
        {checkout && (
          <button className="btn" id="wa">
            {t("Send Order on WhatsApp")}
          </button>
        )}
        <button disabled={busy} className="btn outlineBtn">
          {t(live ? "Send enquiry" : "Save demo enquiry")}
        </button>
      </div>
      <p role="status">{t(status)}</p>
    </form>
  );
}
