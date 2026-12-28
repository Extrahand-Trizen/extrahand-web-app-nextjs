export const CONTENT_ADMIN_URL =
  (typeof window === "undefined" && process.env.CONTENT_ADMIN_URL) ||
  process.env.NEXT_PUBLIC_CONTENT_ADMIN_URL!;
