export interface Order {
    orderId: string;
    shopId: string;
    status: OrderStatus;
    createdAt: string;
    readyAt: string | null;
    collectedAt: string | null;
    pickupDeadline: string | null;
    totalPrice: number;
    lines: OrderLine[];
    pickupCode: string;
}

export type OrderStatus = "PAID" | "IN_PROGRESS" | "READY" | "COLLECTED" | "EXPIRED";

export interface OrderLine {
    orderLineId: string;
    productId: string;
    productName: string;
    quantity: number;
    paymentMode: string;
    unitPrice: number;
    unitPoints: number | null;
}