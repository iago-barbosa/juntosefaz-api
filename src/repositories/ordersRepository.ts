import type { PoolClient } from "pg";
import type { Order, OrderItem } from "../types/order";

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
