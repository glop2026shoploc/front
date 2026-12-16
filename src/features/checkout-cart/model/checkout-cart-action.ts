"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {checkoutCart, CheckoutResult} from "@/entities/cart";
import { routes } from "@/shared/config/routes";
import type { PaymentMode } from "@/shared/lib/payment-mode";

export type CheckoutError = Extract<CheckoutResult, { ok: false }>;

export async function checkoutCartAction(paymentMode: PaymentMode): Promise<CheckoutError> {
    // Une Server Action est un endpoint public : on ne fait pas confiance à la valeur reçue
    if (paymentMode !== "WALLET" && paymentMode !== "POINTS") {
        return { ok: false, message: "Moyen de paiement inconnu." };
    }

    const result = await checkoutCart(paymentMode);
    if (!result.ok) {
        return result;
    }

    // Le panier est vidé : l'en-tête (compteur du panier) doit être re-rendu
    revalidatePath("/", "layout");
    redirect(routes.myOrdersAfterPayment(result.earnedPoints));
}