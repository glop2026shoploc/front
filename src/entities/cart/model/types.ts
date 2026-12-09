import {PaymentMode} from "@/shared/lib/payment-mode";

export interface CartItem {
    productId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    unitPoints: number | null;
    lineTotal: number;
    /** false quand le stock du commerçant ne couvre plus la quantité demandée. */
    available: boolean;
    availableQuantity: number;
}

/** tous les articles viennent du même commerçant. */
export interface Cart {
    orderId: string | null;
    shopId: string | null;
    status: "CART";
    items: CartItem[];
    itemCount: number;
    total: number;
    hasUnavailableItems: boolean;
}

/** Codes d'erreur renvoyés par le service commande. */
export type CartErrorCode =
    | "PRODUCT_UNAVAILABLE"
    | "PRODUCT_NOT_FOUND"
    | "CART_OTHER_SHOP"
    | "CART_ITEM_NOT_FOUND"
    | "INVALID_REQUEST"
    | "CATALOGUE_UNAVAILABLE"
    | "CONFLICT"
    | "NOT_ENOUGH_POINTS"
    | "NOT_ENOUGH_WALLET";

export type CartResult =
    | { ok: true; cart: Cart }
    | { ok: false; code?: CartErrorCode; message: string };

export type CheckoutResult =
    | { ok: true; orderId: string }
    | { ok: false; code?: CartErrorCode; message: string };