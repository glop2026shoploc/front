import { MapPinIcon, WalletIcon } from "lucide-react";
import type { ClientInfo } from "../../model/types";
import { ProfileInfoRow } from "../../ui/profile-info-row";
import { ClientWalletCard } from "../client-point";
import { getMyLoyaltyAccount, LoyaltyAccount } from "@/entities/loyalty-account";
import { Wallet } from "@/entities/wallet";

export interface ClientProfileCardProps {
    clientInfo: ClientInfo;
    loyaltyAccount: LoyaltyAccount|null;
    wallet: Wallet|null;
}

export function ClientProfileCard({ clientInfo, loyaltyAccount, wallet }: ClientProfileCardProps) {
    return (
        <div className="flex flex-col gap-6">
        <dl className="grid gap-2 sm:grid-cols-2">
            <ProfileInfoRow icon={MapPinIcon} label="Ville rattachée" value={clientInfo.cityName} />
        </dl>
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

        <ClientWalletCard loyaltyAccount={loyaltyAccount} wallet={wallet} />
      </section>
    </div>
    
        
    );
}
