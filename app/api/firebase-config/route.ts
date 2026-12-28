import { FIREBASE_CONFIG } from "@/lib/config";

export function GET() {
  return new Response(`self.firebaseConfig = ${JSON.stringify(FIREBASE_CONFIG)};`, {
    headers: { "Content-Type": "application/javascript", "Cache-Control": "no-cache" },
  });
}
