import { env } from "../config/env";
import { AppError } from "../errors/AppError";
import { PaymentStatus } from "../types/payment";
import {
  CreatePixChargeInput,
  CreatePixChargeResult,
  PaymentGateway,
} from "./PaymentGateway";

type JsfChargeResponse = {
  id: string;
  status: string;
  pix_code?: string;
};

export class JuntoSeFazGateway implements PaymentGateway {
  private mapStatus(external: string): PaymentStatus {
    switch (external) {
      case "approved":
        return "succeeded";
      case "declined":
      case "failed":
        return "failed";
      case "expired":
      case "cancelled":
        return "expired";
      default:
        return "pending";
    }
  }

  private async request(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<JsfChargeResponse> {
    let res: Response;
    try {
      res = await fetch(`${env.JSF_API_URL}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${env.JSF_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : null,
        signal: AbortSignal.timeout(10000),
      });
    } catch (error) {
      console.error("Junto Se Faz error: ", error);

      throw new AppError("Falha ao comunicar com o gateway de pagamento", 502);
    }

    if (!res.ok) {
      console.error("Junto Se Faz error: ", res.status, await res.text());

      throw new AppError("Falha ao comunicar com o gateway de pagamento", 502);
    }

    return (await res.json()) as JsfChargeResponse;
  }

  async createPixCharge({
    amountCents,
    reference,
  }: CreatePixChargeInput): Promise<CreatePixChargeResult> {
    const data = await this.request("POST", "/charges", {
      amount: amountCents / 100,
      currency: "BRL",
      reference,
      method: "pix",
    });

    if (!data.pix_code) {
      throw new AppError("Gateway não retornou o código Pix", 502);
    }

    return {
      externalId: data.id,
      pixCode: data.pix_code,
      status: this.mapStatus(data.status),
    };
  }

  async simulatePayment(
    externalId: string,
  ): Promise<{ status: PaymentStatus }> {
    const data = await this.request("POST", `/charges/${externalId}/approve`);

    return { status: this.mapStatus(data.status) };
  }
}
