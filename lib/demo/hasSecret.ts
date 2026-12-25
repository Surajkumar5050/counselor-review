// Checks the secret that starts the nightly reset. Vercel sends it as "Bearer ..." when CRON_SECRET is set.
import { createHash, timingSafeEqual } from "node:crypto";

export function hasSecret(header: string | null, secret: string | undefined) {
  if (!secret) return false; // Without a secret on the server, nobody gets in.
  return timingSafeEqual(scrambled(header ?? ""), scrambled(`Bearer ${secret}`));
}

// Both sides get the same length, and how long the check takes says nothing about the secret.
function scrambled(text: string) {
  return createHash("sha256").update(text).digest();
}
