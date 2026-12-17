import test from "node:test";
import assert from "node:assert/strict";
import { lines, total, whatsapp } from "./src/utils/cart.ts";
test("minimum quantities, missing products and partial total", () => {
  let l = lines(
    [
      { id: "a", moq: 3, price: "1.15" },
      { id: "b", moq: 1, price: "" },
    ],
    { a: 1, b: 4, c: 1 },
  );
  assert.equal(l.length, 2);
  assert.equal(total(l), 3.45);
});
test("WhatsApp encoding", () =>
  assert.equal(
    whatsapp("+91 99", "a & b\n#"),
    "https://wa.me/9199?text=a%20%26%20b%0A%23",
  ));
