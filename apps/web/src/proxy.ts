import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
};

export const proxy = (request: NextRequest) => {
  const path = request.nextUrl.pathname;
  const api = path.startsWith("/api/");
  const cli = path.startsWith("/api/cli/");
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  const host = request.headers.get("host");
  const local = new Set([request.nextUrl.origin]);
  if (host) local.add(`${request.nextUrl.protocol}//${host}`);
  if (process.env.NEXT_PUBLIC_APP_URL) local.add(new URL(process.env.NEXT_PUBLIC_APP_URL).origin);

  if (api && !cli) {
    const sensitiveExport = path.startsWith("/api/environments/");
    const mutation = request.method !== "GET" && request.method !== "HEAD";
    if (
      (mutation || sensitiveExport) &&
      ((fetchSite && fetchSite !== "same-origin") ||
        (origin ? !local.has(origin) : mutation))
    ) {
      return NextResponse.json({ error: "Origem inválida." }, { status: 403, headers: privateHeaders });
    }
  }

  const nonce = randomBytes(16).toString("base64");
  const policy = [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", policy);

  if (api || /^\/(dashboard|login|register)(\/|$)/.test(path)) {
    for (const [key, value] of Object.entries(privateHeaders)) response.headers.set(key, value);
  }
  return response;
};

export const config = {
  matcher: ["/((?!_next/|favicon.ico|file.svg|globe.svg|next.svg|vercel.svg|window.svg).*)"],
};
