// Server-only pricing: what a bag costs comes from the products in the database, never from the browser.

const MAX_LINES = 15; // Razorpay keeps at most 15 notes on an order
const MAX_QTY = 50;

// Returns { lines, total } in rupees, or { error } with a message for the shopper.
export function priceItems(items, products) {
  if (!Array.isArray(items) || !items.length) return { error: "Your bag is empty." };
  if (items.length > MAX_LINES) return { error: "Too many different items in one order." };

  const lines = [];
  for (const item of items) {
    const product = products.find((p) => p.id === item?.productId);
    const size = product?.sizes?.find((s) => s.label === item.size);
    const price = Number(size?.price);
    if (!product || product.comingSoon || !(price > 0)) {
      return { error: "An item in your bag is no longer available. Please remove it and try again." };
    }
    if (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > MAX_QTY) {
      return { error: "Please check the quantities in your bag." };
    }
    lines.push({ productId: product.id, size: size.label, qty: item.qty, price });
  }
  return { lines, total: lines.reduce((sum, l) => sum + l.price * l.qty, 0) };
}

// The priced lines travel with the Razorpay order as notes, so what is saved after payment is what was paid for.
export function linesToNotes(lines) {
  return Object.fromEntries(lines.map((l, i) => [`item_${i + 1}`, JSON.stringify([l.productId, l.size, l.qty, l.price])]));
}

export function linesFromNotes(notes) {
  const lines = [];
  for (let i = 1; notes?.[`item_${i}`]; i++) {
    const [productId, size, qty, price] = JSON.parse(notes[`item_${i}`]);
    lines.push({ productId, size, qty, price });
  }
  return lines;
}
