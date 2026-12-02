import { Router } from "express";
import { fakeAuth } from "../middlewares/fakeAuth";
import {
  getOrderById,
  getOrders,
  postOrder,
  updateOrderStatus,
} from "./../controller/ordersController";

export const ordersRouter = Router();

// temporario até a implementação do login
ordersRouter.use(fakeAuth);

ordersRouter.post("/", postOrder);
ordersRouter.get("/:id", getOrderById);
ordersRouter.post("/:id/simulate-payment", updateOrderStatus);
ordersRouter.get("/", getOrders);
