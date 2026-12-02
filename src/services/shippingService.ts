import { AppError } from "../errors/AppError";

export function calculateShipping(
  zipCode: string,
  subtotalCents: number,
): number {
  const prefix = Number(zipCode.slice(0, 5));

  if (prefix >= 1000 && prefix <= 39999) {
    // região sudeste
    return subtotalCents >= 10000 ? 0 : 1500;
  } else if (prefix >= 80000 && prefix <= 99999) {
    // região sul
    return subtotalCents >= 10000 ? 0 : 1500;
  } else if (prefix >= 40000 && prefix <= 69999) {
    // região norte e nordeste
    return 3000;
  } else if (prefix >= 76800 && prefix <= 77999) {
    // região norte RO e TO (exceções a regra de CEP do Brasil)
    return 3000;
  } else if (prefix >= 70000 && prefix <= 79999) {
    // região centro-oeste
    return 2000;
  } else {
    throw new AppError("CEP inválido", 400);
  }
}
