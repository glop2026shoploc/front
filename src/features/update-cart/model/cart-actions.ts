"use server";

import { refresh } from "next/cache";
import {
    addCartItem,
    clearCart,
    removeCartItem,
    updateCartItemQuantity,
    type CartResult,
} from "@/entities/cart";

export type CartActionResult = { ok: true } | { ok: false; code?: string; message: string };

function done(result: CartResult | { ok: true } | { ok: false; message: string }): CartActionResult {
    if (result.ok) {
        // Met à jour la page courante et le compteur du panier dans l'en-tête
        refresh();
        return { ok: true };
    }
    return result;
}

export async function addToCartAction(shopId: string, productId: string): Promise<CartActionResult> {
    return done(await addCartItem(shopId, productId));
}

/** Vide le panier (articles d'un autre commerçant) puis ajoute l'article. */
export async function replaceCartAndAddAction(shopId: string, productId: string): Promise<CartActionResult> {
    const cleared = await clearCart();
    if (!cleared.ok) {
        return cleared;
    }
    return done(await addCartItem(shopId, productId));
}

export async function updateCartItemQuantityAction(productId: string, quantity: number): Promise<CartActionResult> {
    return done(await updateCartItemQuantity(productId, quantity));
}

export async function removeFromCartAction(productId: string): Promise<CartActionResult> {
    return done(await removeCartItem(productId));
}

export async function clearCartAction(): Promise<CartActionResult> {
    return done(await clearCart());
}
