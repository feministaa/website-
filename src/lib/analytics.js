// Shop events, sent to Google Tag Manager (which passes them on to GA4) and to the Meta Pixel.

// A product with its size, or a bag line, in the shape GA4 expects.
const sizeOf = (product) => product.sizes?.[product.sizes.length - 1];

export function productItem(product, size = sizeOf(product), quantity = 1) {
  return {
    item_id: product.slug,
    item_name: product.name,
    item_brand: "Feminista",
    item_variant: size?.label,
    price: size?.price,
    quantity,
  };
}

export const lineItem = (line, quantity = line.qty) =>
  productItem(line, { label: line.size, price: line.price }, quantity);

// A page can mount twice while the page transition runs; the same view straight after itself is one view.
let lastView = { key: "", at: 0 };
function repeatedView(event, items) {
  if (!event.startsWith("view_item")) return false;
  const key = event + items.map((i) => i.item_id).join();
  const repeated = key === lastView.key && Date.now() - lastView.at < 1500;
  lastView = { key, at: Date.now() };
  return repeated;
}

// The Meta Pixel's names for the same events; the rest go to GA4 only.
const META_EVENTS = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
};

// An event sent before the pixel's snippet has run waits for it (components/layout/MetaPixel).
export function sendToMeta(...args) {
  if (window.fbq) window.fbq(...args);
  else (window.fbqPending = window.fbqPending || []).push(args);
}

// Sends one ecommerce event. Measurement must never get in the way of the shop, so it cannot throw.
export function track(event, items, extra = {}) {
  if (typeof window === "undefined") return;
  try {
    if (repeatedView(event, items)) return;
    const value = items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ ecommerce: null }); // clears the previous event's items
    window.dataLayer.push({ event, ecommerce: { currency: "INR", value, items, ...extra } });
    if (META_EVENTS[event]) {
      const data = {
        content_type: "product",
        content_ids: items.map((i) => i.item_id),
        contents: items.map((i) => ({ id: i.item_id, quantity: i.quantity, item_price: i.price })),
        num_items: items.reduce((sum, i) => sum + i.quantity, 0),
        currency: "INR",
        value,
      };
      // The order number lets Meta drop a purchase it hears about twice.
      sendToMeta("track", META_EVENTS[event], data, ...(extra.transaction_id ? [{ eventID: String(extra.transaction_id) }] : []));
    }
  } catch {
    // ignore
  }
}
