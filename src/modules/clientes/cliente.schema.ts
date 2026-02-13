import { z } from "zod";

export const createClienteSchema = z.object({
  nombre: z.string().min(1),
  dpi: z.string().min(5),
  email: z.string().email().optional(),
  telefono: z.string().optional(),
});