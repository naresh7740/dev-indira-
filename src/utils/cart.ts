export type Cart = Record<string, number>;
export function lines<T extends { id: string; moq: number; price: string }>(
  products: T[],
  cart: Cart,
) {
  return products
    .filter((p) => cart[p.id] > 0)
    .map((p) => ({ ...p, qty: Math.max(cart[p.id], p.moq) }));
}
export function total(items: { price: string; qty: number }[]) {
  return (
    items.reduce((s, p) => s + Math.round(Number(p.price) * 100) * p.qty, 0) /
    100
  );
}
export function whatsapp(phone: string, msg: string) {
  return (
    "https://wa.me/" +
    phone.replace(/\D/g, "") +
    "?text=" +
    encodeURIComponent(msg)
  );
}
