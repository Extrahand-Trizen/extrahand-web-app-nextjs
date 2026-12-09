import Link from "next/link";
import type { Metadata } from "next";
import { HELPER_APP_PLAY_STORE_URL } from "@/lib/openAppBridge";

export const metadata: Metadata = {
  title: "Open ExtraHand",
  description: "Open the ExtraHand app or continue on the website.",
};

export default function OpenAppPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-12">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] w-full max-w-md flex-col items-center justify-center text-center">
        <div className="w-full rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-gray-900">
            Open ExtraHand
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            If the app did not open automatically, install it or continue on
            the ExtraHand website.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <a
              href={HELPER_APP_PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-amber-500 px-4 py-3 text-sm font-semibold text-white hover:bg-amber-600"
            >
              Download the helper app on Google Play
            </a>
            <Link
              href="/services"
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Continue on the website
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
