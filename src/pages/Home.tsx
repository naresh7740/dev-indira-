import { Phone, Mail, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useShop } from "../context/shop";
import { Chat } from "../App";
import { Enquiry } from "./Checkout";
import { lazy } from "react";
const Showcase = lazy(() => import("./Showcase"));
export function Home() {
  return (
    <>
      <Showcase />
      <main>
        <Contact />
      </main>
    </>
  );
}
export function About() {
  const { s, t } = useShop();
  return (
    <div className="story">
      <img src="/hero.webp" loading="lazy" alt={t("Our Product Categories")} />
      <div>
        <span className="eyebrow">{t("About Us")}</span>
        <h2>{s.company.name}</h2>
        <p>{t(s.company.about)}</p>
        <p>
          {t(
            "Send DEV INDRA ENTERPRISES your supply list. We’ll discuss quantities, pack sizes and delivery details before you place an order.",
          )}
        </p>
        <h3>{t("Our Mission")}</h3>
        <p>
          {t(
            "Make it simple to source everyday supplies in the quantities each workplace needs.",
          )}
        </p>
        <h3>{t("Our Vision")}</h3>
        <p>
          {t(
            "Help Chennai teams spend less time coordinating routine purchases.",
          )}
        </p>
      </div>
    </div>
  );
}
export function Contact({ form = false }) {
  const {
      s: { company: c },
      t,
      wa,
    } = useShop(),
    url = "https://maps.google.com/maps?q=" + encodeURIComponent(c.address);
  return (
    <section>
      <h2>{t("Contact Us")}</h2>
      <p>{t("Tell us what you need, how much and where it should go.")}</p>
      <div className="grid md:grid-cols-2 gap-7">
        <div className="info">
          <h3>{c.name}</h3>
          <p>{c.address}</p>
          {[c.mobile, c.office].map((n) => (
            <a key={n} href={"tel:" + n}>
              <Phone size={17} />
              {n}
            </a>
          ))}
          <a href={"mailto:" + c.email}>
            <Mail size={17} />
            {c.email}
          </a>
          <a href={wa()}>
            <Chat />
            WhatsApp
          </a>
          <a href={url} target="_blank" rel="noreferrer">
            <MapPin size={17} />
            {t("Directions")}
          </a>
        </div>
        <iframe
          className="w-full h-80 rounded-xl"
          title="Google Maps"
          loading="lazy"
          src={url + "&output=embed"}
        />
      </div>
      {form && <Enquiry />}
    </section>
  );
}
export function Legal({ privacy }: { privacy: boolean }) {
  const { t, s } = useShop();
  return (
    <main>
      <h2>{t(privacy ? "Privacy Policy" : "Terms and Conditions")}</h2>
      <p>
        {t(
          privacy
            ? "This browser stores cart, language and recent products. Enquiries are stored locally in demo mode or in Firebase for follow-up. WhatsApp links share the draft with WhatsApp. Google Maps loads external content. Contact us to request deletion."
            : "Sample images and listings are illustrative. Confirm brand, quantity, price, tax and delivery with us before ordering. An enquiry does not confirm a purchase. No payments are collected here.",
        )}
      </p>
      <a href={"mailto:" + s.company.email}>{s.company.email}</a>
    </main>
  );
}
export function Missing() {
  const { t } = useShop();
  return (
    <main>
      <h2>404 · {t("Page not found")}</h2>
      <Link className="btn" to="/">
        {t("Home")}
      </Link>
    </main>
  );
}
