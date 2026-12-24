"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./account.module.css";
import tableStyles from "@/components/admin/AdminTable.module.css";
import { formatINR, formatDate } from "@/lib/format";
import { useForm } from "@/lib/useForm";
import Field from "@/components/ui/Field";
import AnimateIn from "@/components/ui/AnimateIn";

function badgeClass(status) {
  const map = {
    delivered: tableStyles.badgeDelivered,
    processing: tableStyles.badgeProcessing,
    pending: tableStyles.badgePending,
    shipped: tableStyles.badgeShipped,
    cancelled: tableStyles.badgeCancelled,
  };
  return `${tableStyles.badge} ${map[status] || ""}`;
}

const RULES = {
  name: "name",
  phone: { type: "phone", required: false },
  city: { type: "city", required: false },
};

export default function AccountDashboardClient({ user, orders }) {
  const [editing, setEditing] = useState(false);
  const { values: form, field, validate, reset } = useForm(user, RULES);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    if (!validate(e.currentTarget)) return;
    setSaving(true);
    try {
      const res = await fetch("/api/account/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not save changes.");
      }
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/account/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <main className={styles.dashWrap}>
      <AnimateIn className={styles.dashHeader}>
        <div>
          <h1 className={styles.dashTitle}>Hello, {user.name.split(" ")[0]}</h1>
          <p className={styles.dashSub}>Welcome to your Feminista account.</p>
        </div>
        <button className="btn btn-ghost" onClick={handleLogout}>
          Sign Out
        </button>
      </AnimateIn>

      <div className={styles.dashGrid}>
        <AnimateIn className={styles.card}>
          <h2 className={styles.cardTitle}>Your Details</h2>
          {editing ? (
            <form noValidate onSubmit={handleSave}>
              <Field label="Full Name" kind="name" {...field("name")} />
              <Field label="Phone" kind="phone" {...field("phone")} />
              <Field label="City" kind="city" {...field("city")} />
              {error && <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 12 }}>{error}</p>}
              <div className={styles.actions}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className={styles.infoRow}>
                <span>Name</span>
                <span>{user.name}</span>
              </div>
              <div className={styles.infoRow}>
                <span>Email</span>
                <span>{user.email}</span>
              </div>
              <div className={styles.infoRow}>
                <span>Phone</span>
                <span>{user.phone || "—"}</span>
              </div>
              <div className={styles.infoRow}>
                <span>City</span>
                <span>{user.city || "—"}</span>
              </div>
              <div className={styles.infoRow}>
                <span>Member Since</span>
                <span>{formatDate(user.joined)}</span>
              </div>
              <div className={styles.actions}>
                <button className="btn btn-outline" onClick={() => { reset(); setError(""); setEditing(true); }}>
                  Edit Details
                </button>
              </div>
            </>
          )}
        </AnimateIn>

        <AnimateIn delay={0.1} className={styles.card}>
          <h2 className={styles.cardTitle}>Order History</h2>
          {orders.length === 0 ? (
            <div className={styles.empty}>
              <p style={{ marginBottom: 16 }}>You haven&rsquo;t placed an order yet.</p>
              <Link href="/fragrances" className="btn btn-outline">
                Explore Fragrances
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className={styles.orderRow}>
                <div>
                  <div className={styles.orderId}>{order.id}</div>
                  <div style={{ color: "var(--ink-faint)", fontSize: 12 }}>{formatDate(order.date)}</div>
                  {order.awbNumber && (
                    <div style={{ fontSize: 11.5, marginTop: 2 }}>
                      <a
                        href={`https://www.ithinklogistics.co.in/postship/tracking/${order.awbNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "var(--gold-deep)" }}
                      >
                        Track Order {order.courierName ? `(${order.courierName})` : ""}
                      </a>
                    </div>
                  )}
                  {order.expectedDelivery && (
                    <div style={{ color: "var(--ink-faint)", fontSize: 11.5, marginTop: 2 }}>
                      Expected by {formatDate(order.expectedDelivery)}
                    </div>
                  )}
                </div>
                <div>{order.items.reduce((s, i) => s + i.qty, 0)} item(s)</div>
                <div>{formatINR(order.total)}</div>
                <span className={badgeClass(order.status)}>{order.status}</span>
              </div>
            ))
          )}
        </AnimateIn>
      </div>
    </main>
  );
}
