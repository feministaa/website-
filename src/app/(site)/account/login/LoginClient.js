"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "../account.module.css";
import { useForm } from "@/lib/useForm";
import Field from "@/components/ui/Field";
import AnimateIn from "@/components/ui/AnimateIn";
import GoogleSignInButton from "@/components/ui/GoogleSignInButton";

const RULES = { email: "email", password: "password" };

export default function LoginClient() {
  const { values: form, field, validate } = useForm({}, RULES);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/account";
  const registerHref = next !== "/account" ? `/account/register?next=${encodeURIComponent(next)}` : "/account/register";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!validate(e.currentTarget)) return;
    setLoading(true);
    try {
      const res = await fetch("/api/account/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not sign in.");
      }
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.authWrap}>
      <AnimateIn>
        <span className="eyebrow" style={{ display: "block", textAlign: "center", marginBottom: 10 }}>
          The Feminista Circle
        </span>
        <h1 className={styles.authTitle}>Welcome back</h1>
        <p className={styles.authSub}>
          {next === "/checkout" ? "Sign in to continue to checkout." : "Sign in to view your orders and manage your details."}
        </p>

        <GoogleSignInButton label="Sign in with Google" next={next} />
        <div className={styles.divider}>Or sign in with email</div>

        <form noValidate onSubmit={handleSubmit}>
          <Field label="Email" kind="email" {...field("email")} />
          <Field label="Password" type="password" autoComplete="current-password" {...field("password")} />
          {error && <p className={styles.error}>{error}</p>}
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Signing In…" : "Sign In"}
          </button>
        </form>

        <p className={styles.switchLine}>
          New to Feminista? <Link href={registerHref}>Create an account</Link>
        </p>
      </AnimateIn>
    </main>
  );
}
