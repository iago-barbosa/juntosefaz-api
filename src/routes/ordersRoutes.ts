import { Router } from "express";
import { fakeAuth } from "../middlewares/fakeAuth";
import { getOrderById, postOrder } from "./../controller/ordersController";

export const ordersRouter = Router();

// temporario até a implementação do login
ordersRouter.use(fakeAuth);

ordersRouter.post("/", postOrder);
ordersRouter.get("/:id", getOrderById);
