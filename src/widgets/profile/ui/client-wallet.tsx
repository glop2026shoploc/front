import { Coins, Wallet as WalletLucideIcon, WalletIcon } from "lucide-react";
import type { LoyaltyAccount } from "@/entities/loyalty-account";
import type { Wallet } from "@/entities/wallet";
import { WalletStat } from "../../../shared/ui/stat";

export interface ClientWalletProps {
    wallet: Wallet | null;
    loyaltyAccount: LoyaltyAccount | null;
}

export function ClientWallet({ wallet, loyaltyAccount }: ClientWalletProps) {
    const points = loyaltyAccount?.pointsBalance;
    return (
        <section aria-labelledby="wallet-title" className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <WalletIcon aria-hidden className="size-[18px]" />
                </div>
                <h3 id="wallet-title" className="text-base font-semibold tracking-tight">
                    Mon portefeuille
                </h3>
                <div className="h-px flex-1 bg-border" />
            </div>
            <dl className="flex w-full items-center gap-3 rounded-lg bg-muted/50 px-3 py-2.5">
                <WalletStat
                    icon={WalletLucideIcon}
                    label="Montant dans le portefeuille"
                    value={wallet ? `${wallet.balance.toFixed(2)}€` : "Récupération du portefeuille impossible."}
                />
                <WalletStat
                    icon={Coins}
                    label="Points utilisables"
                    value={points !== undefined ? `${points} pt${points > 1 ? "s" : ""}` : "Récupération du compte impossible."}
                />
            </dl>
        </section>
    );
}
