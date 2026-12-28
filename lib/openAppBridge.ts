export const APP_SCHEME = process.env.NEXT_PUBLIC_APP_SCHEME!;
export const ANDROID_PACKAGE = process.env.NEXT_PUBLIC_ANDROID_PACKAGE!;
export const HELPER_APP_ANDROID_PACKAGE = process.env.NEXT_PUBLIC_HELPER_APP_ANDROID_PACKAGE!;
export const PLAY_STORE_URL =
  process.env.NEXT_PUBLIC_PLAY_STORE_URL!;
export const HELPER_APP_PLAY_STORE_URL =
  `https://play.google.com/store/apps/details?id=${HELPER_APP_ANDROID_PACKAGE}`;
export const APP_STORE_URL =
  process.env.NEXT_PUBLIC_APP_STORE_URL!;
export const WHATSAPP_HOME_SERVICES_BRIDGE_BASE =
  `${process.env.NEXT_PUBLIC_APP_URL}/open/home-services`;

const MONGO_ID_RE = /^[a-f0-9]{24}$/i;

export function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent);
}

export function getStoreFallbackUrl(): string {
  if (isIOSDevice()) return APP_STORE_URL;
  if (isAndroidDevice()) return PLAY_STORE_URL;
  return PLAY_STORE_URL;
}

export function openAppOrStore(path = ""): void {
  if (typeof window === "undefined") return;

  const deepLink = buildAppDeepLink(path);
  window.location.href = deepLink;

  window.setTimeout(() => {
    if (document.visibilityState === "hidden") return;

    const fallback = getStoreFallbackUrl();
    window.location.assign(fallback);
  }, 1500);
}

/** Public HTTPS bridge used in WhatsApp template buttons. */
export const WHATSAPP_TASK_OPEN_BRIDGE_BASE = `${process.env.NEXT_PUBLIC_APP_URL}/open/tasks`;

export function isValidTaskId(taskId: string): boolean {
  return MONGO_ID_RE.test(String(taskId || "").trim());
}

export function buildAppDeepLink(path: string): string {
  const normalized = path.replace(/^\/+/, "");
  return `${APP_SCHEME}://${normalized}`;
}

export function buildHomeServicesDeepLink(): string {
  return buildAppDeepLink("services");
}

export function buildServiceDeepLink({
  categoryId,
  categorySlug,
  subcategoryId,
  subcategorySlug,
}: {
  categoryId?: string;
  categorySlug: string;
  subcategoryId?: string;
  subcategorySlug: string;
}): string {
  const params = new URLSearchParams({
    categorySlug,
    subcategorySlug,
  });

  if (categoryId) params.set("categoryId", categoryId);
  if (subcategoryId) params.set("subcategoryId", subcategoryId);

  return `${buildHomeServicesDeepLink()}?${params.toString()}`;
}

export function buildTaskOpenDeepLink(taskId: string, track = false): string {
  const id = encodeURIComponent(taskId.trim());
  return track
    ? buildAppDeepLink(`tasks/${id}/track`)
    : buildAppDeepLink(`tasks/${id}`);
}

export function buildWhatsAppTaskBridgeUrl(taskId: string, track = false): string {
  const id = encodeURIComponent(taskId.trim());
  return track
    ? `${WHATSAPP_TASK_OPEN_BRIDGE_BASE}/${id}/track`
    : `${WHATSAPP_TASK_OPEN_BRIDGE_BASE}/${id}`;
}

export function buildWhatsAppHomeServicesBridgeUrl(): string {
  return WHATSAPP_HOME_SERVICES_BRIDGE_BASE;
}
