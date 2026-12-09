// The shop's product photography (the SKU Catalogue shoot, December 2026), kept with the site rather than in
// the database so the live site, which reads the same database, is untouched until this ships.
// The first image is the card and the head of the gallery. Only the shop applies this (see shopProducts);
// the admin reads and saves the database as it is.
const SKU = "/images/products/sku";
const CATALOGUE = {
  locken: [7, 1, 5, 2, 4, 6].map((n) => `${SKU}/locken-${n}.webp`),
  vers: [5, 7, 3, 4, 6].map((n) => `${SKU}/vers-${n}.webp`),
  fresca: [6, 1, 2, 4, 3].map((n) => `${SKU}/fresca-${n}.webp`),
};

// The portrait of the bottle in hand, for the phone banner on the product page.
export const IN_HAND = {
  locken: `${SKU}/locken-6.webp`,
  vers: `${SKU}/vers-6.webp`,
  fresca: `${SKU}/fresca-4.webp`,
};

export function withCatalogue(product) {
  const images = product && CATALOGUE[product.slug];
  if (!images) return product;
  return { ...product, cardImage: images[0], images };
}

export const shopProducts = (products) => products.map(withCatalogue);
