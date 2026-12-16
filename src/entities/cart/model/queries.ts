import { apiConfig } from "@/shared/config/api";
import { apiFetch } from "@/shared/api/fetch";
import type {Cart, CartErrorCode, CartResult, CheckoutResult} from "./types";
import {PaymentMode} from "@/shared/lib/payment-mode";

const cartUrl = `${apiConfig.commande}/cart`;

/** Panier du client connecté, avec la disponibilité à jour de chaque article. */
export async function getCart(): Promise<Cart> {
    const response = await apiFetch(cartUrl);

    if (!response.ok) {
        throw new Error((await readCartError(response)).message);
    }

    return response.json();
}

export async function addCartItem(shopId: string, productId: string, quantity = 1): Promise<CartResult> {
    return toResult(await apiFetch(`${cartUrl}/items`, { method: "POST", body: { shopId, productId, quantity } }));
}

/** Fixe la quantité d'un article ; 0 le retire. */
export async function updateCartItemQuantity(productId: string, quantity: number): Promise<CartResult> {
    return toResult(await apiFetch(`${cartUrl}/items/${encodeURIComponent(productId)}`, { method: "PUT", body: { quantity } }));
}

export async function removeCartItem(productId: string): Promise<CartResult> {
    return toResult(await apiFetch(`${cartUrl}/items/${encodeURIComponent(productId)}`, { method: "DELETE" }));
}

export async function clearCart(): Promise<{ ok: true } | { ok: false; message: string }> {
    const response = await apiFetch(cartUrl, { method: "DELETE" });
    return response.ok ? { ok: true } : { ok: false, message: (await readCartError(response)).message };
}

async function toResult(response: Response): Promise<CartResult> {
    if (response.ok) {
        return { ok: true, cart: await response.json() };
    }
    return { ok: false, ...(await readCartError(response)) };
}

async function readCartError(response: Response): Promise<{ code?: CartErrorCode; message: string }> {
    const error = await response.json().catch(() => null);
    if (typeof error?.message === "string") {
        return { code: error.code, message: error.message };
    }
    if (response.status === 401 || response.status === 403) {
        return { message: "Connectez-vous avec un compte client pour utiliser le panier." };
    }
    return { message: `Erreur lors de la mise à jour du panier (${response.status}).` };
}

export async function checkoutCart(paymentMode: PaymentMode): Promise<CheckoutResult> {
    const response = await apiFetch(`${cartUrl}/checkout`, { method: "POST", body: { paymentMode } });
    if (response.ok) {
        const order: { orderId: string; earnedPoints?: number } = await response.json();
        return { ok: true, orderId: order.orderId, earnedPoints: order.earnedPoints ?? 0 };
    }
    return { ok: false, ...(await readCartError(response)) };
}
