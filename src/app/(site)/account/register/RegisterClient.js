"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "../account.module.css";
import { useForm } from "@/lib/useForm";
import Field from "@/components/ui/Field";
import AnimateIn from "@/components/ui/AnimateIn";
import GoogleSignInButton from "@/components/ui/GoogleSignInButton";

const RULES = {
  name: "name",
  email: "email",
  phone: { type: "phone", required: false },
  city: { type: "city", required: false },
  password: "newPassword",
};

export default function RegisterClient() {
  const { values: form, field, validate } = useForm({}, RULES);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/account";
  const loginHref = next !== "/account" ? `/account/login?next=${encodeURIComponent(next)}` : "/account/login";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!validate(e.currentTarget)) return;
    setLoading(true);
    try {
      const res = await fetch("/api/account/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not create account.");
      }
      if (data.pendingEmailConfirmation) {
        setPendingConfirmation(true);
        return;
      }
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (pendingConfirmation) {
    return (
      <main className={styles.authWrap}>
        <AnimateIn>
          <span className="eyebrow" style={{ display: "block", textAlign: "center", marginBottom: 10 }}>
            The Feminista Circle
          </span>
          <h1 className={styles.authTitle}>Check your email</h1>
          <p className={styles.authSub}>
            We&apos;ve sent a confirmation link to {form.email}. Click it to activate your account, then sign in.
          </p>
          <Link href={loginHref} className="btn btn-primary btn-block" style={{ marginTop: 20 }}>
            Go to Sign In
          </Link>
        </AnimateIn>
      </main>
    );
  }

  return (
    <main className={styles.authWrap}>
      <AnimateIn>
        <span className="eyebrow" style={{ display: "block", textAlign: "center", marginBottom: 10 }}>
          The Feminista Circle
        </span>
        <h1 className={styles.authTitle}>Create your account</h1>
        <p className={styles.authSub}>
          {next === "/checkout" ? "Create an account to continue to checkout." : "Track orders, save your details and enjoy a faster checkout."}
        </p>

        <GoogleSignInButton label="Sign up with Google" next={next} />
        <div className={styles.divider}>Or sign up with email</div>

        <form noValidate onSubmit={handleSubmit}>
          <Field label="Full Name" kind="name" {...field("name")} />
          <Field label="Email" kind="email" {...field("email")} />
          <Field label="Phone (optional)" kind="phone" {...field("phone")} />
          <Field label="City (optional)" kind="city" {...field("city")} />
          <Field label="Password" type="password" autoComplete="new-password" {...field("password")} />
          {error && <p className={styles.error}>{error}</p>}
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Creating Account…" : "Create Account"}
          </button>
        </form>

        <p className={styles.switchLine}>
          Already have an account? <Link href={loginHref}>Sign in</Link>
        </p>
      </AnimateIn>
    </main>
  );
}
