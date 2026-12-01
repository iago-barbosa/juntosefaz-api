import type { Request, Response } from "express";
import { shippingQuerySchema } from "../schemas/shippingSchemas";
import { calculateShipping } from "../services/shippingService";

export function getshippingFee(req: Request, res: Response) {
  const { zipCode, subtotalCents } = shippingQuerySchema.parse(req.query);
  const shippingFeeCents = calculateShipping(zipCode, subtotalCents);
  res.json({ shippingFeeCents });
}
