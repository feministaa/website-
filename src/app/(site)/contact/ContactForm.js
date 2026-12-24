"use client";

import { useState } from "react";
import { useForm } from "@/lib/useForm";
import styles from "./page.module.css";

const TOPICS = ["An order", "Damaged or incorrect order", "Choosing a fragrance", "Gifting", "Something else"];

const RULES = { name: "name", order: { type: "orderNumber", required: false }, message: "message" };

// Splits a useForm field into what goes on the input and the message under it.
function inputProps({ error, required, ...input }) {
  const errorId = `${input.id}-error`;
  return {
    input: {
      ...input,
      "aria-required": required,
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? errorId : undefined,
    },
    error: error ? (
      <em id={errorId} className={styles.fieldError} role="alert">
        {error}
      </em>
    ) : null,
  };
}

// There is no mail service behind the site, so sending opens the visitor's email app with the message
// already addressed and written.
export default function ContactForm({ email }) {
  const [sent, setSent] = useState(false);
  const { field, validate } = useForm({}, RULES);
  const name = inputProps(field("name"));
  const order = inputProps(field("order"));
  const message = inputProps(field("message"));

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate(e.currentTarget)) return;
    const data = new FormData(e.currentTarget);
    const order = data.get("order");
    const subject = `${data.get("topic")}${order ? ` · Order ${order}` : ""}`;
    const body = `${data.get("message")}\n\n${data.get("name")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>Your name</span>
          <input name="name" type="text" autoComplete="name" {...name.input} />
          {name.error}
        </label>
        <label className={styles.field}>
          <span>Order number (optional)</span>
          <input name="order" type="text" placeholder="FEM-1001" {...order.input} />
        </label>
      </div>
      <label className={styles.field}>
        <span>Topic</span>
        <select name="topic" defaultValue={TOPICS[0]}>
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        <span>Message</span>
        <textarea name="message" rows={6} {...message.input} />
        {message.error}
      </label>
      <button type="submit" className="btn btn-primary">
        Send message
      </button>
      <p className={styles.note} aria-live="polite">
        {sent
          ? `Your email app should now be open with the message ready. If it didn't open, write to ${email}.`
          : "Sending opens your email app with the message ready to go."}
      </p>
    </form>
  );
}
