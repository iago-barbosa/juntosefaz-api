import { pool } from "../config/database";
import { AppError } from "../errors/AppError";
import { JuntoSeFazGateway } from "../gateways/JuntoSeFazGateway";
import * as ordersRepository from "../repositories/ordersRepository";
import { insertPayment } from "../repositories/paymentsRepository";
import { findActiveByIds } from "../repositories/productsRepository";
import type { CreateOrderInput } from "../schemas/orderSchemas";
import { calculateShipping } from "./shippingService";

export async function createOrder(userId: number, input: CreateOrderInput) {
  const ids = input.items.map((item) => item.productId);
  const products = await findActiveByIds(ids);

  if (products.length !== input.items.length) {
    throw new AppError("Produto inválido ou indisponível", 400);
  }

  const productsById = new Map(products.map((item) => [item.id, item]));

  let subtotal = 0;
  for (const item of input.items) {
    const product = productsById.get(item.productId)!;
    subtotal += product.price_cents * item.quantity;
  }

  const shipping = calculateShipping(input.zipCode, subtotal);
  const total = subtotal + shipping;

  const client = await pool.connect();
  let order;
  try {
    await client.query("BEGIN");
    order = await ordersRepository.insertOrder(
      client,
      userId,
      shipping,
      input.address,
      input.zipCode,
      total,
    );

    if (!order) {
      throw new AppError("Falha ao criar pedido", 500);
    }

    for (const item of input.items) {
      const product = productsById.get(item.productId)!;

      await ordersRepository.insertOrderItem(
        client,
        order.id,
        product.id,
        item.quantity,
        product.price_cents,
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  const gateway = new JuntoSeFazGateway();
  const charge = await gateway.createPixCharge({
    amountCents: total,
    reference: `order_${order.id}`,
  });

  const pix = await insertPayment(
    order.id,
    "juntosefaz",
    charge.externalId,
    charge.pixCode,
    total,
  );

  return {
    orderId: order.id,
    subtotalCents: subtotal,
    shippingCents: shipping,
    totalCents: total,
    pixCode: charge.pixCode,
    expiresAt: pix?.pix_expires_at,
  };
}

export async function getOrderById(orderId: number, userId: number) {
  const order = await ordersRepository.findOrderWithPayment(orderId, userId);
  if (!order) throw new AppError("Pedido não encontrado", 404);
  return order;
}

export async function getOrders(userId: number) {
  const orders = await ordersRepository.findOrdersByUserId(userId);
  return orders;
}
