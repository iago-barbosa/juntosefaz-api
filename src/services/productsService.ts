import * as productsRepository from "./../repositories/productsRepository";
import { AppError } from "../errors/AppError";

export function listProducts() {
  return productsRepository.findAllAvailable();
}

export async function getProduct(id: number) {
  const product = await productsRepository.findById(id);
  if (!product) throw new AppError("Produto não encontrado", 404);
  return product;
}
