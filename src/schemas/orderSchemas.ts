import { z } from "zod";
import { zipCodeSchema } from "./commonSchemas";

export const orderItemSchema = z.object({
  productId: z.coerce
    .number({ error: "ID inválido" })
    .int("ID inválido")
    .positive("ID inválido"),
  quantity: z.int().min(1, "Adicione ao menos uma unidade").max(1000),
});

export const createOrderSchema = z.object({
  items: z
    .array(orderItemSchema)
    .min(1, "Escolha pelo menos um item 3D")
    .refine((items) => {
      const ids = items.map((item) => item.productId);
      return new Set(ids).size === ids.length;
    }, "Produto repetido no pedido"),
  address: z
    .string()
    .trim()
    .min(5, "Insira um endereço válido")
    .max(255, "Endereço muito longo"),
  zipCode: zipCodeSchema,
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
