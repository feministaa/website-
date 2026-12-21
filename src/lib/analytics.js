// Events for Google Tag Manager (components/layout/TagManager), which passes them on to GA4.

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

// Sends one GA4 ecommerce event. Measurement must never get in the way of the shop, so it cannot throw.
export function track(event, items, extra = {}) {
  if (typeof window === "undefined") return;
  try {
    const value = items.reduce((sum, i) => sum + (i.price || 0) * i.quantity, 0);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ ecommerce: null }); // clears the previous event's items
    window.dataLayer.push({ event, ecommerce: { currency: "INR", value, items, ...extra } });
  } catch {
    // ignore
  }
}
