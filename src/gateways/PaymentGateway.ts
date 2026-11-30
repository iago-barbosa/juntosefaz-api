import type { PaymentStatus } from "../types/payment";

export type CreatePixChargeInput = { amountCents: number; reference: string };
export type CreatePixChargeResult = {
  externalId: string;
  pixCode: string;
  status: PaymentStatus;
};

export interface PaymentGateway {
  createPixCharge(input: CreatePixChargeInput): Promise<CreatePixChargeResult>;
  simulatePayment(externalId: string): Promise<{ status: PaymentStatus }>;
}
