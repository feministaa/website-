import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "feminista_admin_session";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 8;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "feminista180";

function sameText(a, b) {
  const digest = (v) => crypto.createHash("sha256").update(String(v)).digest();
  return crypto.timingSafeEqual(digest(a), digest(b));
}

// Signed with a server-only secret, so a session can't be made up in the browser. The password is part of
// what is signed: changing it signs every admin out.
function sign(expires) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY environment variable.");
  return crypto.createHmac("sha256", secret).update(`admin-session|${expires}|${ADMIN_PASSWORD}`).digest("hex");
}

export function checkAdminPassword(password) {
  return sameText(password, ADMIN_PASSWORD);
}

export function adminSessionValue() {
  const expires = Date.now() + ADMIN_SESSION_SECONDS * 1000;
  return `${expires}.${sign(expires)}`;
}

export async function isAdminAuthed() {
  const store = await cookies();
  const [expires, signature] = (store.get(ADMIN_COOKIE)?.value || "").split(".");
  if (!signature || !(Number(expires) > Date.now())) return false;
  return sameText(signature, sign(expires));
}

// For admin pages. The layout's own check isn't enough: a page can be requested without its layout.
export async function requireAdmin() {
  if (!(await isAdminAuthed())) redirect("/admin/login");
}
