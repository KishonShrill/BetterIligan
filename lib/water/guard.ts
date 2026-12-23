import { headers } from "next/headers";

// Abuse checks for the public water form.

// Cloudflare sets cf-connecting-ip itself. x-forwarded-for can be written by the
// sender, so it is only the fallback for local use.
export async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("cf-connecting-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

// One home usually holds a whole IPv6 /64, so only that part identifies it.
function networkOf(ip: string): string {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const gap = Math.max(0, 8 - left.length - right.length);
  const groups =
    tail === undefined ? left : [...left, ...Array(gap).fill("0"), ...right];
  return groups
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, ""))
    .join(":");
}

// A keyed hash stands in for the address, so the address is never stored.
export async function reporterKey(ip: string): Promise<string> {
  const secret =
    process.env.ADMIN_SESSION_SECRET ??
    process.env.ADMIN_PASSWORD ??
    (process.env.NODE_ENV === "production" ? "" : "water-dev-secret");
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not set");
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`water:${networkOf(ip)}`),
  );
  return Array.from(new Uint8Array(mac).slice(0, 12), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

// Same rule as actions/bangon.ts: checked whenever a secret key is configured,
// skipped in local development without one.
export async function verifyCaptcha(
  token: string,
  ip: string,
): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return true;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip !== "unknown") body.append("remoteip", ip);
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (err) {
    console.error("reCAPTCHA verification error:", err);
    return false;
  }
}
