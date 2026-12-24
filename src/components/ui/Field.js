import styles from "./Field.module.css";

// Which keyboard a phone shows and what the browser may autofill, by kind of field.
const KINDS = {
  name: { autoComplete: "name" },
  phone: { type: "tel", inputMode: "numeric", autoComplete: "tel-national", prefix: "+91" },
  email: { type: "email", inputMode: "email", autoComplete: "email" },
  address: { autoComplete: "street-address" },
  city: { autoComplete: "address-level2" },
  pincode: { inputMode: "numeric", autoComplete: "postal-code" },
};

// A labelled input with its error under it. Spread `useForm().field(key)` into it.
export default function Field({ label, kind, id, error, required, ...input }) {
  const { prefix, ...attrs } = KINDS[kind] || {};
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={`${styles.box} ${error ? styles.invalid : ""}`}>
        {prefix && <span className={styles.prefix}>{prefix}</span>}
        <input
          id={id}
          name={id}
          className={styles.input}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...attrs}
          {...input}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
