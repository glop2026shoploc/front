import {Cart, CartItem} from "../model/types";

export function cartPointsTotal(cart: Cart): number | null {
    const items = cart.items.filter((item) => item.available);
    if (items.length === 0 || items.some((item) => item.unitPoints === null)) {
        return null;
    }
    return items.reduce((sum, item) => sum + (item.unitPoints ?? 0) * item.quantity, 0);
}

export function isPayableWithPoints(item: CartItem): boolean {
    return item.unitPoints !== null;
}