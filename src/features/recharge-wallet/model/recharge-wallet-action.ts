"use server";

import { revalidatePath } from "next/cache";
import { rechargeWallet } from "@/entities/wallet";
import { routes } from "@/shared/config/routes";

export type RechargeWalletResponse =
    | { success: true; balance: number }
    | { success: false; message: string };

export async function rechargeWalletAction(amount: number): Promise<RechargeWalletResponse> {
    try {
        const wallet = await rechargeWallet(amount);
        revalidatePath(routes.wallet);
        return { success: true, balance: wallet.balance };
    } catch (error) {
        return {
            success: false,
            message: error instanceof Error ? error.message : "Une erreur est survenue.",
        };
    }
}
