import { Router } from "express";
import * as productsController from "./../controller/productsController";

export const productsRouter = Router();

productsRouter.get("/", productsController.getAll);
productsRouter.get("/:id", productsController.getById);
