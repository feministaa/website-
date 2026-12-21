"use client";

import { useEffect } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import ScentBottle from "@/components/ui/ScentBottle";
import CartThumb from "@/components/ui/CartThumb";
import AnimateIn from "@/components/ui/AnimateIn";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { lineItem, track } from "@/lib/analytics";

export default function CartClient() {
  const { items, hydrated, updateQty, removeFromCart, subtotal } = useCart();
  // Once per visit to the page, as soon as the saved bag has been read.
  useEffect(() => {
    if (hydrated && items.length) track("view_cart", items.map((i) => lineItem(i)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);
  const shipping = 0;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <main className={styles.wrap}>
        <div className={styles.empty}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <ScentBottle accent="#eb9d1b" accentSoft="var(--gold-40)" size={140} />
          </div>
          <h1 className={styles.emptyTitle}>Your bag is empty</h1>
          <Link href="/fragrances" className="btn btn-primary">
            Explore Fragrances
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.wrap}>
      <AnimateIn>
        <h1 className={styles.title}>Your Bag</h1>
      </AnimateIn>
      <div className={styles.layout}>
        <div>
          {items.map((item) => (
            <div key={`${item.productId}-${item.size}`} className={styles.row}>
              <div className={styles.imgBox} style={{ background: `linear-gradient(160deg, ${item.accentSoft}55, var(--bg-alt))` }}>
                <CartThumb item={item} size={64} />
              </div>
              <div>
                <div className={styles.name}>{item.name}</div>
                <div className={styles.meta}>
                  {item.expression}
                </div>
                <div className={styles.rowControls}>
                  <div style={{ display: "inline-flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: 2 }}>
                    <button style={{ width: 30, height: 32 }} onClick={() => updateQty(item.productId, item.size, item.qty - 1)}>
                      −
                    </button>
                    <span style={{ width: 28, textAlign: "center", fontSize: 13 }}>{item.qty}</span>
                    <button style={{ width: 30, height: 32 }} onClick={() => updateQty(item.productId, item.size, item.qty + 1)}>
                      +
                    </button>
                  </div>
                  <button className={styles.remove} onClick={() => removeFromCart(item.productId, item.size)}>
                    Remove
                  </button>
                </div>
              </div>
              <div className={styles.priceCol}>{formatINR(item.price * item.qty)}</div>
            </div>
          ))}
          <div style={{ marginTop: 26 }}>
            <Link href="/fragrances" className="btn btn-ghost">
              ← Continue Shopping
            </Link>
          </div>
        </div>

        <div className={styles.summary}>
          <h2 className={styles.summaryTitle}>Order Summary</h2>
          <div className={styles.summaryRow}>
            <span>Subtotal</span>
            <span>{formatINR(subtotal)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Shipping</span>
            <span>Complimentary</span>
          </div>
          <div className={styles.summaryTotal}>
            <span>Total</span>
            <span>{formatINR(total)}</span>
          </div>
          <p className={styles.taxNote}>Inclusive of all taxes</p>
          <Link href="/checkout" className="btn btn-primary btn-block">
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </main>
  );
}
