import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useShop } from "../context/shop";
const gallery = [
  "Stationery",
  "Housekeeping",
  "Disposables",
  "Carpet Brush",
  "Wooden Cutlery",
  "Paper Containers",
  "Household Gloves",
  "Tissue Box",
  "Scrub Pad",
];
const photos = [
  "/c0.webp",
  "/c1.webp",
  "/c2.webp",
  ...[10, 27, 31, 28, 39, 42].map((n) => "/item" + n + ".webp"),
];
export function PageBanner({ title }: { title: string }) {
  const { t } = useShop();
  return (
    <div className="pageBanner">
      <div className="wrap">
        <Link to="/">{t("Home")}</Link> / {title}
        <h1>{title}</h1>
      </div>
    </div>
  );
}
export function Gallery() {
  const { t } = useShop(),
    [index, set] = useState(0),
    dialog = useRef<HTMLDialogElement>(null);
  const move = (step: number) =>
    set((i) => (i + step + gallery.length) % gallery.length);
  return (
    <main className="album">
      <div className="photoGrid">
        {gallery.map((name, i) => (
          <button
            key={name}
            onClick={() => {
              set(i);
              dialog.current?.showModal();
            }}
          >
            <img loading="lazy" src={photos[i]} alt={name} />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <button aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <img alt={gallery[index]} src={photos[index]} />
        <div className="between">
          <button aria-label="Previous" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          {index + 1} / {gallery.length}
          <button aria-label="Next" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
      </dialog>
    </main>
  );
}
