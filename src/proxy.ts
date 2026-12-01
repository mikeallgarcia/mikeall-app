import { NextResponse, type NextRequest } from "next/server";
import { APP_URL } from "@/config/urls";
import { DEMO_COOKIE, accessUrl, demoCredentials, demoToken } from "@/lib/demo-gate";

/**
 * app.mikeallgarcia.com (puerto 8001): área del cliente y panel.
 * 1. Clave del demo: la pantalla de acceso vive en la web; aquí solo se comprueba la cookie
 *    y, si falta, se manda a entrar allá y se vuelve a la misma página.
 * 2. Idiomas: español en la raíz e inglés con /en, igual que la web.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const creds = demoCredentials();
  if (creds) {
    const cookie = request.cookies.get(DEMO_COOKIE)?.value;
    if (!cookie || cookie !== (await demoToken(creds.user, creds.pass))) {
      const url = new URL(accessUrl());
      url.searchParams.set("next", `${APP_URL}${pathname}${search}`);
      const res = NextResponse.redirect(url);
      res.headers.set("Cache-Control", "no-store");
      return res;
    }
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  if (pathname === "/es" || pathname.startsWith("/es/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    url.search = search;
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/es${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!_next/|api/|images/|audio/|favicon.ico|icon.svg|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|mp3|woff2)$).*)",
  ],
};
