import { NextRequest, NextResponse } from "next/server";

function getContentAdminBaseUrl(): string {
   const configured =
      process.env.CONTENT_ADMIN_URL ||
      process.env.NEXT_PUBLIC_CONTENT_ADMIN_URL;

   // Never let the proxy target another local/proxy path, otherwise it can recurse.
   if (!configured || !/^https?:\/\//i.test(configured)) {
      throw new Error("Configure an absolute CONTENT_ADMIN_URL");
   }

   return configured.replace(/\/+$/, "");
}

type RouteParams = {
   path?: string[];
};

export async function GET(
   request: NextRequest,
   context: { params: Promise<RouteParams> }
) {
   const { path: parts = [] } = await context.params;
   const pathname = parts.length ? `/${parts.join("/")}` : "";
   const url = `${getContentAdminBaseUrl()}${pathname}${request.nextUrl.search}`;

   try {
      const response = await fetch(url, {
         headers: {
            "Content-Type": "application/json",
         },
         cache: "no-store",
      });

      const body = await response.text();
      return new NextResponse(body, {
         status: response.status,
         headers: {
            "Content-Type":
               response.headers.get("content-type") || "application/json",
         },
      });
   } catch (error) {
      console.error("Content-admin proxy error:", error);
      return NextResponse.json(
         { error: "Content-admin proxy error" },
         { status: 502 }
      );
   }
}
