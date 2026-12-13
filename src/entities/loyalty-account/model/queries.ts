import { apiConfig } from "@/shared/config/api";
import { apiFetch } from "@/shared/api/fetch";
import type { LoyaltyAccount } from "./types";

export async function getMyLoyaltyAccount(): Promise<LoyaltyAccount | null> {
    const response = await apiFetch(`${apiConfig.fidelity}/loyalty-account/account`);

    if (response.status === 404) {
        return null;
    }
    if (!response.ok) {
        throw new Error("Impossible de charger vos points de fidélité.");
    }

    return response.json();
}