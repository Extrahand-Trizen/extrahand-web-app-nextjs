import type { Metadata } from "next";

import { OpenAppBridgePage } from "@/components/open-app/OpenAppBridgePage";
import { HELPER_APP_PLAY_STORE_URL } from "@/lib/openAppBridge";

export const metadata: Metadata = {
  title: "Aadhaar verification - ExtraHand",
  description: "Continue Aadhaar verification in the ExtraHand app or website.",
};

export default function OpenAppAadhaarVerificationPage() {
  return (
    <OpenAppBridgePage
      appDeepLink={`${process.env.NEXT_PUBLIC_APP_SCHEME}://verify/aadhaar`}
      fallbackUrl="/profile/verify/aadhaar"
      androidFallbackUrl="/profile/verify/aadhaar"
      autoRedirectToFallback={false}
      installUrl={HELPER_APP_PLAY_STORE_URL}
      installLabel="Download the helper app on Google Play"
      headline="Opening Aadhaar verification in ExtraHand…"
    />
  );
}
