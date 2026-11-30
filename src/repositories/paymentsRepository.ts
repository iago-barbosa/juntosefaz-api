import { pool } from "../config/database";
import type { Payment, PaymentGateway } from "../types/payment";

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
