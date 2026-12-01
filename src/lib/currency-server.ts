import "server-only";
import { cookies } from "next/headers";
import { CURRENCY_COOKIE, DEFAULT_CURRENCY, isCurrency, type DisplayCurrency } from "@/config/currency";

/** Moneda que eligió el visitante para ver los precios. */
export async function getCurrency(): Promise<DisplayCurrency> {
  const value = (await cookies()).get(CURRENCY_COOKIE)?.value;
  return isCurrency(value) ? value : DEFAULT_CURRENCY;
}
