import { PaymentStatus } from "./payment";

export type OrderStatus = "pending" | "paid" | "canceled";

export type Order = {
  id: number;
  user_id: number;
  shipping_cents: number;
  address: string;
  zip_code: string;
  total_cents: number;
  status: OrderStatus;
  created_at: Date;
  updated_at: Date;
};

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price_cents: number;
};

export type OrderWithPayment = {
  id: number;
  order_status: OrderStatus;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  created_at: Date;
  payment_status: PaymentStatus | null;
  pix_copy_paste: string | null;
  pix_expires_at: Date | null;
};
