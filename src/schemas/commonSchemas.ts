import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce
    .number({ error: "ID inválido" })
    .int("ID inválido")
    .positive("ID inválido"),
});

export const zipCodeSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, ""))
  .pipe(z.string().length(8, "CEP inválido"));
