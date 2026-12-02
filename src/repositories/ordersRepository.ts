import type { PoolClient } from "pg";
import type {
  Order,
  OrderItem,
  OrderStatus,
  OrderWithPayment,
} from "../types/order";
import { pool } from "../config/database";

export async function insertOrder(
  client: PoolClient,
  user_id: number,
  shipping_cents: number,
  address: string,
  zip_code: string,
  total_cents: number,
) {
  const { rows } = await client.query<Order>(
    "INSERT INTO orders (user_id, shipping_cents, address, zip_code, total_cents) VALUES " +
      "($1, $2, $3, $4, $5) RETURNING *",
    [user_id, shipping_cents, address, zip_code, total_cents],
  );

  return rows[0];
}

export async function insertOrderItem(
  client: PoolClient,
  order_id: number,
  product_id: number,
  quantity: number,
  unit_price_cents: number,
) {
  const { rows } = await client.query<OrderItem>(
    "INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents) VALUES " +
      "($1, $2, $3, $4) RETURNING *",
    [order_id, product_id, quantity, unit_price_cents],
  );

  return rows[0];
}

export async function findOrderWithPayment(
  orderId: number,
  userId: number,
): Promise<OrderWithPayment | undefined> {
  const { rows } = await pool.query<OrderWithPayment>(
    `SELECT
      o.id,
      o.status AS order_status,
      o.total_cents - o.shipping_cents AS subtotal_cents,
      o.shipping_cents,
      o.total_cents,
      o.created_at,
      p.status AS payment_status,
      p.pix_copy_paste,
      p.pix_expires_at
    FROM orders o
    LEFT JOIN LATERAL (
      SELECT status, pix_copy_paste, pix_expires_at
      FROM payments
      WHERE payments.order_id = o.id
      ORDER BY created_at DESC
      LIMIT 1
    ) p ON true
    WHERE o.id = $1 AND o.user_id = $2`,
    [orderId, userId],
  );
  return rows[0];
}

export async function updateOrderStatus(
  client: PoolClient,
  orderId: number,
  status: OrderStatus,
) {
  await client.query(
    "UPDATE orders SET status = $1, updated_at = now() WHERE id = $2",
    [status, orderId],
  );
}

export async function findOrdersByUserId(
  userId: number,
): Promise<OrderWithPayment[]> {
  const { rows } = await pool.query<OrderWithPayment>(
    `SELECT
      o.id,
      o.status AS order_status,
      o.total_cents - o.shipping_cents AS subtotal_cents,
      o.shipping_cents,
      o.total_cents,
      o.created_at,
      p.status AS payment_status,
      p.pix_copy_paste,
      p.pix_expires_at
    FROM orders o
    LEFT JOIN LATERAL (
      SELECT status, pix_copy_paste, pix_expires_at
      FROM payments
      WHERE payments.order_id = o.id
      ORDER BY created_at DESC
      LIMIT 1
    ) p ON true
    WHERE o.user_id = $1
    ORDER BY o.created_at DESC`,
    [userId],
  );
  return rows;
}
