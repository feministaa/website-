// What each customer field may contain, shared by the forms (as people type) and the API routes.
// `clean` drops characters the field can't hold; `check` returns the message to show, or "" when it is fine.

const letters = (v) => v.replace(/[^\p{L}\p{M}\s.'’-]/gu, "").replace(/^\s+/, "").replace(/\s{2,}/g, " ");
const letterCount = (v) => (v.match(/\p{L}/gu) || []).length;

// Any way of writing an Indian mobile becomes its ten digits. Digits beyond ten are kept, so a mistyped
// number is pointed out rather than quietly cut to a different one.
function phoneDigits(v) {
  const digits = v.replace(/\D/g, "").replace(/^0+/, "");
  return (digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits).slice(0, 12);
}

const FIELDS = {
  name: {
    clean: (v) => letters(v).slice(0, 80),
    empty: "Please enter your full name.",
    check: (v) => (letterCount(v) >= 2 ? "" : "Please enter your full name."),
  },
  phone: {
    clean: phoneDigits,
    empty: "Please enter your mobile number.",
    check: (v) => {
      if (v.length !== 10) return "Enter a 10-digit mobile number.";
      return /^[6-9]/.test(v) && !/^(\d)\1+$/.test(v) ? "" : "This doesn't look like an Indian mobile number.";
    },
  },
  email: {
    clean: (v) => v.replace(/\s/g, "").slice(0, 254),
    empty: "Please enter your email.",
    check: (v) =>
      /^[^@\s,;]+@[^@\s,;.]+(\.[^@\s,;.]+)*\.[^@\s,;.\d]{2,}$/.test(v) ? "" : "Enter a valid email, like name@example.com.",
  },
  address: {
    clean: (v) => v.replace(/^\s+/, "").slice(0, 250),
    empty: "Please enter your address.",
    check: (v) =>
      v.trim().length >= 8 && letterCount(v) >= 3 ? "" : "Enter your full address: house number, street and area.",
  },
  city: {
    clean: (v) => letters(v).slice(0, 60),
    empty: "Please enter your city.",
    check: (v) => (letterCount(v) >= 2 ? "" : "Please enter your city."),
  },
  pincode: {
    clean: (v) => v.replace(/\D/g, "").slice(0, 6),
    empty: "Please enter your pincode.",
    check: (v) => (/^[1-9]\d{5}$/.test(v) ? "" : "Enter a valid 6-digit pincode."),
  },
  newPassword: {
    empty: "Please choose a password.",
    check: (v) => (v.length >= 6 ? "" : "Use at least 6 characters."),
  },
  password: { empty: "Please enter your password." },
  message: { empty: "Please write your message." },
  orderNumber: { clean: (v) => v.replace(/[^a-z0-9-]/gi, "").toUpperCase().slice(0, 20) },
};

export function cleanField(type, value) {
  const text = String(value ?? "");
  return FIELDS[type]?.clean ? FIELDS[type].clean(text) : text;
}

export function checkField(type, value, required = true) {
  const text = String(value ?? "");
  if (!text.trim()) return required ? FIELDS[type].empty : "";
  return FIELDS[type].check?.(text) || "";
}

// rules: { formKey: "type" } or { formKey: { type, required: false } }. Returns only the fields with a problem.
export function checkForm(rules, values) {
  const errors = {};
  for (const [key, rule] of Object.entries(rules)) {
    const { type, required = true } = typeof rule === "string" ? { type: rule } : rule;
    const message = checkField(type, values?.[key], required);
    if (message) errors[key] = message;
  }
  return errors;
}

export const CHECKOUT_RULES = {
  name: "name",
  phone: "phone",
  email: "email",
  address: "address",
  city: "city",
  pincode: "pincode",
};
