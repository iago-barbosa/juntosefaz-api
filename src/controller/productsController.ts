import type { Request, Response } from "express";
import * as productsService from "./../services/productsService";
import { idParamSchema } from "../schemas/commonSchemas";

export async function getAll(req: Request, res: Response) {
  const products = await productsService.listProducts();
  res.json(products);
}

export async function getById(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const product = await productsService.getProduct(id);
  res.json(product);
}
