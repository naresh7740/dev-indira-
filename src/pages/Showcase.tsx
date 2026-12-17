import { useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectFade, Autoplay, A11y } from "swiper/modules";
import type { Swiper as Slider } from "swiper";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  PackageCheck,
  Building2,
  GraduationCap,
  Hotel,
  Utensils,
  Headset,
  Layers,
  Pause,
  Play,
  NotebookPen,
  SprayCan,
  Coffee,
} from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useShop } from "../context/shop";
import { slug } from "../data/site";
import { Chat } from "../App";
import { Cards, Sample } from "./Catalog";
import { About } from "./Home";
function Hero() {
  const { s, t, wa } = useShop(),
    reduce = useReducedMotion();
  const [slider, connect] = useState<Slider>(),
    [active, select] = useState(0),
    [paused, pause] = useState(!!reduce);
  return (
    <div className="hero">
      <Swiper
        modules={[Autoplay, EffectFade, A11y]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        onSwiper={connect}
        onSlideChange={(v) => select(v.realIndex)}
        speed={reduce ? 0 : 720}
        rewind
        autoplay={
          reduce
            ? false
            : {
                delay: 7200,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
        }
      >
        {s.banners.map((b, i) => (
          <SwiperSlide key={i}>
            <div className="wrap scene" inert={i !== active}>
              <div className="copy">
                <span className="eyebrow">
                  {t("Business supplies • Chennai")}
                </span>
                <h1>
                  {t(b.heading)} <em>{t(b.accent)}</em>
                </h1>
                <p>{t(b.description)}</p>
                <div className="actions">
                  <Link className="btn" to="/products">
                    {t("Explore Products")}
                    <ArrowRight size={18} />
                  </Link>
                  <Link className="btn outlineBtn" to="/quote">
                    <FileText size={17} />
                    {t("Request Quotation")}
                  </Link>
                </div>
                <a
                  href={wa()}
                  className="textLink"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Chat />
                  {t("WhatsApp Enquiry")}
                </a>
              </div>
              <img
                className="still"
                src={b.image}
                alt=""
                fetchPriority={i ? "low" : "high"}
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      {s.banners.length > 1 && (
        <div className="wrap pager">
          <button
            aria-label="Previous banner"
            onClick={() => slider?.slidePrev()}
          >
            <ChevronLeft />
          </button>
          {s.banners.map((_, i) => (
            <button
              className={active === i ? "dot current" : "dot"}
              key={i}
              onClick={() => slider?.slideTo(i)}
              aria-label={"Banner " + (i + 1)}
            />
          ))}
          <button aria-label="Next banner" onClick={() => slider?.slideNext()}>
            <ChevronRight />
          </button>
          {!reduce && (
            <button
              aria-label={paused ? "Play" : "Pause"}
              onClick={() => {
                if (paused) slider?.autoplay.start();
                else slider?.autoplay.stop();
                pause(!paused);
              }}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
export default function Showcase() {
  const { s, t } = useShop();
  return (
    <>
      <Hero />
      <div className="wrap home">
        <section>
          <div className="between">
            <h2>{t("Our Product Categories")}</h2>
            <Link className="textLink" to="/products">
              {t("View All Products")}
              <ArrowRight size={18} />
            </Link>
          </div>
          <div className="departments">
            {s.categories.map((k, i) => {
              const Icon = [NotebookPen, SprayCan, Coffee][i % 3];
              return (
                <Link
                  className={"category cat" + (i % 3)}
                  to={"/products/" + slug(k)}
                  key={k}
                >
                  <span>
                    <Icon />
                  </span>
                  <h3>{t(k)}</h3>
                  <b>
                    {t("Explore")} <ArrowRight size={16} />
                  </b>
                  <img
                    alt=""
                    src={
                      i < 3
                        ? "/c" + i + ".webp"
                        : s.products.find((p) => p.category === k)?.image ||
                          "/logo-mobile.svg"
                    }
                  />
                </Link>
              );
            })}
          </div>
        </section>
        <section>
          <h2>{t("Featured Products")}</h2>
          <Sample />
          <Cards items={s.products.filter((x) => x.featured)} />
        </section>
        <section>
          <About />
        </section>
        <section>
          <h2>{t("Industries We Serve")}</h2>
          <div className="industries">
            {[Building2, GraduationCap, Hotel, Utensils].map((Icon, i) => (
              <div key={i}>
                <Icon />
                {t(["Offices", "Schools", "Hospitality", "Food service"][i])}
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2>{t("Why Choose Us")}</h2>
          <div className="benefits">
            {[Layers, PackageCheck, Headset].map((Icon, i) => (
              <div key={i}>
                <Icon />
                <h3>
                  {t(
                    [
                      "One combined list",
                      "Pack sizes that fit",
                      "A local contact",
                    ][i],
                  )}
                </h3>
                <p>
                  {t(
                    [
                      "Order across all three categories in one enquiry.",
                      "Discuss quantities for a single desk or an entire building.",
                      "Speak directly with our team in Sowcarpet.",
                    ][i],
                  )}
                </p>
              </div>
            ))}
          </div>
        </section>
        <section>
          <div className="between">
            <h2>{t("Product Gallery")}</h2>
            <Link className="textLink" to="/gallery">
              {t("Our Gallery")} →
            </Link>
          </div>
          <div className="preview">
            {[10, 27, 31, 34, 39, 42].map((n) => (
              <Link key={n} to="/gallery" aria-label={t("Gallery")}>
                <img alt="" loading="lazy" src={"/item" + n + ".webp"} />
              </Link>
            ))}
          </div>
        </section>
        <section className="bulk between">
          <div>
            <span className="eyebrow">{t("Bulk Order Enquiry")}</span>
            <h2>{t("Ready to restock?")}</h2>
          </div>
          <Link className="btn" to="/quote">
            {t("Request Quotation")}
            <ArrowRight />
          </Link>
        </section>
      </div>
    </>
  );
}
