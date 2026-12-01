import { z } from "zod";
import { zipCodeSchema } from "./commonSchemas";

export const shippingQuerySchema = z.object({
  zipCode: zipCodeSchema,
  subtotalCents: z.coerce.number().int().min(0),
});
