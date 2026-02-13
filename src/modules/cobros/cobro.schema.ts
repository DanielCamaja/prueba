import { z } from "zod";

export const createCobroSchema = z.object({
  cliente_id: z.number().int().positive(),
  monto: z.number().positive(),
  moneda: z.string().min(1),
  referencia_externa: z.string().min(1),
});

export const procesarLoteSchema = z.object({
  ids: z.array(z.number().int().positive()).min(1),
});
