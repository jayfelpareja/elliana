import { NextResponse, type NextRequest } from "next/server";

// Optional family password. It is ON only when SITE_PASSWORD is set.
export function proxy(request: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return NextResponse.next();

  const [scheme, encoded] = (request.headers.get("authorization") ?? "").split(" ");
  if (scheme === "Basic" && encoded) {
    try {
      const decoded = atob(encoded);
      if (decoded.slice(decoded.indexOf(":") + 1) === password) return NextResponse.next();
    } catch {
      // Malformed header: fall through and ask again.
    }
  }
  return new NextResponse("This is a private family album.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Family album"' },
  });
}
