export type PaymentGateway = "juntosefaz" | "mock";

export type PaymentStatus = "pending" | "succeeded" | "failed" | "expired";

export type Payment = {
  id: number;
  order_id: number;
  gateway: PaymentGateway;
  external_id: string;
  pix_copy_paste: string;
  pix_expires_at: Date;
  status: PaymentStatus;
  amount_cents: number;
  created_at: Date;
  updated_at: Date;
};
