import type { Request, Response } from "express";
import { createOrderSchema } from "../schemas/orderSchemas";
import { AppError } from "../errors/AppError";
import { createOrder } from "../services/ordersService";

export async function postOrder(req: Request, res: Response) {
  if (!req.userId) {
    throw new AppError("Usuário não autenticado", 401);
  }
  const input = createOrderSchema.parse(req.body);
  const newOrder = await createOrder(req.userId, input);
  res.status(201).json(newOrder);
}
