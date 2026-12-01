/**
 * Proveedor de pagos detrás de una interfaz (módulo Payments).
 * Demo: implementación simulada. Fase 1: Stripe u otro según el país del negocio.
 * Nunca se guardan datos de tarjeta: solo la referencia del proveedor.
 */
export type CheckoutInput = {
  orderId: string;
  kind: "deposit" | "balance" | "full";
  amount: number;
  currency: string;
  description: string;
};

export type CheckoutResult = { ok: true; reference: string } | { ok: false; error: string };

export interface PaymentProvider {
  readonly name: string;
  createCheckout(input: CheckoutInput): Promise<CheckoutResult>;
}

export const mockPaymentProvider: PaymentProvider = {
  name: "mock",
  async createCheckout(input) {
    await new Promise((r) => setTimeout(r, 900));
    if (input.amount <= 0) return { ok: false, error: "amount" };
    return { ok: true, reference: `demo_${input.orderId}_${Date.now().toString(36)}` };
  },
};
