export type PaymentMode = "WALLET" | "POINTS";

export const paymentModeLabels: Record<PaymentMode, string> = {
    WALLET: "mon portefeuille",
    POINTS: "mes points de fidélité",
}