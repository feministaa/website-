"use client";

import { useState } from "react";
import { checkForm, cleanField } from "@/lib/validate";

const typeOf = (rule) => (typeof rule === "string" ? rule : rule.type);

// Form state that cleans what is typed and shows a field's error once the visitor leaves it (or tries to send).
// `rules` is the shape checkForm takes, and its keys are the inputs' ids.
export function useForm(initial, rules) {
  const start = () => Object.fromEntries(Object.keys(rules).map((k) => [k, cleanField(typeOf(rules[k]), initial[k])]));
  const [values, setValues] = useState(start);
  const [touched, setTouched] = useState({});
  const problems = checkForm(rules, values);

  function field(key) {
    return {
      id: key,
      value: values[key],
      required: typeof rules[key] === "string" || rules[key].required !== false,
      error: touched[key] ? problems[key] : undefined,
      onChange: (e) => {
        const value = cleanField(typeOf(rules[key]), e.target.value);
        setValues((v) => ({ ...v, [key]: value }));
      },
      // Leaving an empty field untouched is not a mistake yet; sending the form is.
      onBlur: () => {
        if (!values[key]) return;
        setTouched((t) => ({ ...t, [key]: true }));
        if (!typeOf(rules[key]).toLowerCase().includes("password")) setValues((v) => ({ ...v, [key]: v[key].trim() }));
      },
    };
  }

  // True when the form can be sent; otherwise shows every error and goes to the first one.
  function validate(formElement) {
    setTouched(Object.fromEntries(Object.keys(rules).map((k) => [k, true])));
    const first = Object.keys(rules).find((k) => problems[k]);
    if (first) formElement.querySelector(`#${first}`)?.focus();
    return !first;
  }

  function reset() {
    setValues(start());
    setTouched({});
  }

  return { values, field, validate, reset };
}
