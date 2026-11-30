import type { PoolClient } from "pg";
import { pool } from "../config/database";
import type { Payment, PaymentGateway, PaymentStatus } from "../types/payment";

export async function insertPayment(
  order_id: number,
  gateway: PaymentGateway,
  external_id: string,
  pix_copy_paste: string,
  amount_cents: number,
) {
  const { rows } = await pool.query<Payment>(
    "INSERT INTO payments (order_id, gateway, external_id, pix_copy_paste, amount_cents, pix_expires_at) VALUES " +
      "($1, $2, $3, $4, $5, now() + interval '30 minutes') RETURNING *",
    [order_id, gateway, external_id, pix_copy_paste, amount_cents],
  );

  return rows[0];
}

export async function findLatestPaymentByOrder(
  orderId: number,
  userId: number,
): Promise<
  Pick<Payment, "id" | "external_id" | "status" | "pix_expires_at"> | undefined
> {
  const { rows } = await pool.query<
    Pick<Payment, "id" | "external_id" | "status" | "pix_expires_at">
  >(
    `SELECT p.id, p.external_id, p.status, p.pix_expires_at
      FROM payments p
      JOIN orders o ON o.id = p.order_id
      WHERE p.order_id = $1 AND o.user_id = $2
      ORDER BY p.created_at DESC LIMIT 1`,
    [orderId, userId],
  );

  return rows[0];
}

export async function updatePaymentStatus(
  client: PoolClient,
  paymentId: number,
  status: PaymentStatus,
) {
  await client.query(
    "UPDATE payments SET status = $1, updated_at = now() WHERE id = $2",
    [status, paymentId],
  );
}
