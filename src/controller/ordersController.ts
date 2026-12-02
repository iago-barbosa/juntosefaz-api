import type { Request, Response } from "express";
import { createOrderSchema } from "../schemas/orderSchemas";
import { AppError } from "../errors/AppError";
import * as orderService from "../services/ordersService";
import * as paymentService from "../services/paymentsService";
import { idParamSchema } from "../schemas/commonSchemas";

export async function postOrder(req: Request, res: Response) {
  if (!req.userId) {
    throw new AppError("Usuário não autenticado", 401);
  }
  const input = createOrderSchema.parse(req.body);
  const newOrder = await orderService.createOrder(req.userId, input);
  res.status(201).json(newOrder);
}

export async function getOrderById(req: Request, res: Response) {
  if (!req.userId) {
    throw new AppError("Usuário não autenticado", 401);
  }
  const { id } = idParamSchema.parse(req.params);
  const order = await orderService.getOrderById(id, req.userId);
  res.json(order);
}

export async function updateOrderStatus(req: Request, res: Response) {
  if (!req.userId) {
    throw new AppError("Usuário não autenticado", 401);
  }
  const { id } = idParamSchema.parse(req.params);
  const order = await paymentService.simulateOrderPayment(id, req.userId);
  res.json(order);
}

export async function getOrders(req: Request, res: Response) {
  if (!req.userId) {
    throw new AppError("Usuário não autenticado", 401);
  }
  const orders = await orderService.getOrders(req.userId);
  res.json(orders);
}
