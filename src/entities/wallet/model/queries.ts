import { apiConfig } from "@/shared/config/api";
import { apiFetch } from "@/shared/api/fetch";
import type { Wallet } from "./types";

export async function getWallet(): Promise<Wallet> {
    const response = await apiFetch(`${apiConfig.commande}/wallet`);
    if (!response.ok) {
        throw new Error("Impossible de charger le portefeuille.");
    }
    return response.json();
}

export async function rechargeWallet(amount: number): Promise<Wallet> {
    const response = await apiFetch(`${apiConfig.commande}/wallet/recharge`, {
        method: "POST",
        body: { amount },
    });
    if (!response.ok) {
        throw new Error("La recharge a été refusée.");
    }
    return response.json();
}
