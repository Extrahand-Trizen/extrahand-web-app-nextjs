"use client";

import React, { useEffect, useMemo, useState } from "react";
import { PLAY_STORE_URL } from "@/lib/openAppBridge";

type OpenAppBridgePageProps = {
  appDeepLink: string;
  headline?: string;
  fallbackUrl?: string;
  androidFallbackUrl?: string;
  autoRedirectToFallback?: boolean;
  installUrl?: string;
  installLabel?: string;
};

export function OpenAppBridgePage({
  appDeepLink,
  headline = "Opening ExtraHand…",
  fallbackUrl,
  androidFallbackUrl,
  autoRedirectToFallback = true,
  installUrl,
  installLabel = "Download ExtraHand",
}: OpenAppBridgePageProps) {
  const [showFallback, setShowFallback] = useState(!autoRedirectToFallback);

  const isAndroid = useMemo(
    () => typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent),
    []
  );
  const isIos = useMemo(
    () =>
      typeof navigator !== "undefined" &&
      /iPhone|iPad|iPod/i.test(navigator.userAgent),
    []
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const openApp = () => {
      window.location.assign(appDeepLink);
      if (isAndroid) {
        window.setTimeout(() => {
          if (document.visibilityState === "hidden") return;
          const iframe = document.createElement("iframe");
          iframe.style.display = "none";
          iframe.src = appDeepLink;
          document.body.appendChild(iframe);
          window.setTimeout(() => document.body.removeChild(iframe), 1200);
        }, 400);
      }
    };

    openApp();

    let chromeTimer: number | undefined;
    if (isAndroid) {
      chromeTimer = window.setTimeout(() => {
        if (document.visibilityState === "hidden") return;
        const url = new URL(window.location.href);
        if (url.searchParams.get("viaChrome") === "1") return;
        url.searchParams.set("viaChrome", "1");
        const hostAndPath = `${url.host}${url.pathname}${url.search}`;
        window.location.href = `intent://${hostAndPath}#Intent;scheme=https;package=com.android.chrome;end`;
      }, 1200);
    }

    let storeTimer: number | undefined;
    let fallbackTimer: number | undefined;
    if (autoRedirectToFallback) {
      const fallbackDestination = isAndroid
        ? androidFallbackUrl ?? PLAY_STORE_URL
        : fallbackUrl;

      storeTimer = window.setTimeout(() => {
        if (document.visibilityState === "hidden") return;
        if (!fallbackDestination) return;
        window.location.assign(fallbackDestination);
      }, 3500);

      fallbackTimer = window.setTimeout(() => {
        if (document.visibilityState === "hidden") return;
        setShowFallback(true);
      }, 4000);
    }

    return () => {
      if (chromeTimer) window.clearTimeout(chromeTimer);
      if (storeTimer !== undefined) window.clearTimeout(storeTimer);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
  }, [
    appDeepLink,
    fallbackUrl,
    androidFallbackUrl,
    autoRedirectToFallback,
    isAndroid,
    isIos,
  ]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-white">
      {showFallback ? (
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900">{headline}</h1>
          <p className="mt-2 text-sm text-gray-600">
            If the app did not open, choose an option below.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <a
              href={appDeepLink}
              className="w-full rounded-lg bg-amber-500 px-4 py-3 text-sm font-semibold text-white hover:bg-amber-600"
            >
              Open ExtraHand
            </a>
            {installUrl ? (
              <a
                href={installUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-amber-600 underline"
              >
                {installLabel}
              </a>
            ) : null}
            {fallbackUrl ? (
              <a
                href={fallbackUrl}
                className="text-sm text-gray-500 underline"
              >
                Continue on the website
              </a>
            ) : null}
          </div>
        </div>
      ) : (
        <>
          <div
            className="h-8 w-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin mb-4"
            aria-hidden
          />
          <p className="text-gray-700 text-center text-sm">{headline}</p>
        </>
      )}
    </main>
  );
}
