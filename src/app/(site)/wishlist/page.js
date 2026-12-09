import WishlistClient from "./WishlistClient";
import { getProducts } from "@/lib/dataStore";
import { shopProducts } from "@/lib/catalogue";

export const metadata = {
  title: "Your Wishlist — Feminista",
  description: "Fragrances you've saved for later at Feminista.",
  robots: { index: false, follow: true },
};

export default async function WishlistPage() {
  const products = shopProducts(await getProducts());
  return <WishlistClient products={products} />;
}
