import { z } from "zod";

export const orderItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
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
  address: z.string().trim().min(5, "Insira um endereço válido"),
  zipCode: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .pipe(z.string().length(8, "CEP inválido")),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
