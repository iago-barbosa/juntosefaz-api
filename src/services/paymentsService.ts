import { pool } from "../config/database";
import { AppError } from "../errors/AppError";
import { JuntoSeFazGateway } from "../gateways/JuntoSeFazGateway";
import * as orderRepository from "./../repositories/ordersRepository";
import * as paymentRepository from "./../repositories/paymentsRepository";

export async function simulateOrderPayment(orderId: number, userId: number) {
  const payment = await paymentRepository.findLatestPaymentByOrder(
    orderId,
    userId,
  );
  if (!payment) {
    throw new AppError("Pedido não encontrado", 404);
  }

  if (payment.status !== "pending") {
    throw new AppError("Pagamento já processado", 400);
  }

  if (new Date() > payment.pix_expires_at) {
    throw new AppError("Pix expirado", 400);
  }

  const gateway = new JuntoSeFazGateway();
  const { status } = await gateway.simulatePayment(payment.external_id);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await paymentRepository.updatePaymentStatus(client, payment.id, status);
    if (status === "succeeded") {
      await orderRepository.updateOrderStatus(client, orderId, "paid");
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  return orderRepository.findOrderWithPayment(orderId, userId);
}
