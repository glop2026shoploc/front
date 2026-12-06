import { apiConfig } from "@/shared/config/api";
import type { Product } from "./types";
import { apiFetch } from "@/shared/api/fetch";
import { cookies } from "next/headers";

export async function getShopProducts(shopId: string): Promise<Product[]> {
    const response = await apiFetch(`${apiConfig.catalogue}/shops/${shopId}/products`);

    if (!response.ok) {
        throw new Error(`Erreur lors de la récupération des produits ${response.status}`);
    }

    return response.json();
}

/** Envoie la photo d'un produit (réservé au commerçant du commerce et aux administrateurs). */
export async function uploadProductImage(shopId: string, productId: string, file: File): Promise<{ ok: true } | { ok: false; message: string }> {
    const token = (await cookies()).get("token")?.value;
    const body = new FormData();
    body.append("file", file);

    const response = await fetch(`${apiConfig.catalogue}/shops/${shopId}/products/${productId}/image`, {
        method: "PUT",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body,
    });

    if (response.ok) {
        return { ok: true };
    }
    const error = await response.json().catch(() => null);
    return { ok: false, message: error?.message ?? error?.detail ?? `Envoi refusé (${response.status}).` };
}
