"use server";

import { revalidatePath } from "next/cache";
import { rechargeWallet } from "@/entities/wallet";
import { routes } from "@/shared/config/routes";
import { failureFromError, type ActionFailure } from "@/shared/lib/action-result";

export type RechargeWalletResult = { success: true; balance: number } | ActionFailure;

export async function rechargeWalletAction(amount: number): Promise<RechargeWalletResult> {
    try {
        const wallet = await rechargeWallet(amount);
        revalidatePath(routes.wallet);
        return { success: true, balance: wallet.balance };
    } catch (error) {
        return failureFromError(error);
    }
}
