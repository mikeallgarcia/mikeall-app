/**
 * Horario de trabajo de Mikeall para sesiones de grabación (módulo Scheduling).
 * Días: 0 domingo … 6 sábado. Horas en hora local de República Dominicana (UTC-4).
 * Valores de ejemplo: se confirman con el cliente.
 */
export const schedule = {
  timezone: "America/Santo_Domingo",
  days: {
    0: null,
    1: { open: 10, close: 20 },
    2: { open: 10, close: 20 },
    3: { open: 10, close: 20 },
    4: { open: 10, close: 20 },
    5: { open: 10, close: 22 },
    6: { open: 12, close: 18 },
  } as Record<number, { open: number; close: number } | null>,
  daysAhead: 21,
  minHours: 1,
  maxHours: 6,
  /** Minutos que se retiene una hora mientras el cliente paga el depósito. */
  holdMinutes: 10,
  /** Horas mínimas de anticipación para cancelar sin perder el depósito. */
  cancelNoticeHours: 48,
} as const;
