import { NextResponse, type NextRequest } from "next/server";
import { APP_URL, WEB_URL } from "@/config/urls";

/**
 * Clave del demo privado (patrón de vista previa de Millstone Core, igual que en dB Studios BCN).
 * Se activa solo si existen DEMO_USER y DEMO_PASSWORD (en .env.local o en Vercel).
 * Para quitarla: borra las dos variables y vuelve a desplegar.
 */
export const DEMO_COOKIE = "mg_demo";
/** Cookie que no es httpOnly: le dice al sitio que muestre el modal de bienvenida una vez. */
export const WELCOME_COOKIE = "mg_welcome";
export const ACCESS_PATH = "/acceso";

export function demoCredentials() {
  const user = process.env.DEMO_USER;
  const pass = process.env.DEMO_PASSWORD;
  return user && pass ? { user, pass } : null;
}

/** Valor de la cookie: huella de usuario y clave. Si cambias la clave, todas las sesiones caducan. */
export async function demoToken(user: string, pass: string) {
  const data = new TextEncoder().encode(`mikeallgarcia-demo:${user}:${pass}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Solo rutas internas de la web o direcciones del app, para que nadie pueda redirigir fuera del proyecto.
 * Así el app (puerto 8001) puede mandar a entrar aquí y volver a donde estaba.
 */
export function safeNext(next: string | null | undefined) {
  if (!next) return "/";
  if (next === APP_URL || next.startsWith(`${APP_URL}/`)) return next;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\") || next.startsWith(ACCESS_PATH))
    return "/";
  return next;
}

/**
 * Dominio de las cookies del demo. En local no hace falta: las cookies valen para todos los puertos de localhost.
 * En producción, DEMO_COOKIE_DOMAIN=.mikeallgarcia.com hace que una sola entrada sirva para la web y el app.
 */
export function demoCookieDomain() {
  return process.env.DEMO_COOKIE_DOMAIN || undefined;
}

/** Pantalla de acceso: siempre en la web. */
export const accessUrl = () => `${WEB_URL}${ACCESS_PATH}`;

/** Devuelve la redirección a /acceso, o null si puede pasar. */
export async function demoGate(request: NextRequest): Promise<NextResponse | null> {
  const creds = demoCredentials();
  if (!creds) return null;

  const { pathname, search } = request.nextUrl;
  if (pathname === ACCESS_PATH || pathname.startsWith(`${ACCESS_PATH}/`)) return null;

  const cookie = request.cookies.get(DEMO_COOKIE)?.value;
  if (cookie && cookie === (await demoToken(creds.user, creds.pass))) return null;

  const url = request.nextUrl.clone();
  url.pathname = ACCESS_PATH;
  url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
  const res = NextResponse.redirect(url);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
