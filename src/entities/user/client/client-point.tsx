import { Coins, LucideIcon, Wallet } from "lucide-react";
import { ClientWallet } from "../model/types";
import { ProfileInfoRow } from "../ui/profile-info-row";
import { LoyaltyAccount } from "@/entities/loyalty-account";
import { Wallet as WalletEntity} from "@/entities/wallet";


export interface ClientWalletProp{
    loyaltyAccount : LoyaltyAccount|null;
    wallet: WalletEntity|null;

}

export interface WalletInfoProps{
    icon:LucideIcon;
    label:string;
    value:string;
}

export function ClientWalletCard({loyaltyAccount,wallet}:ClientWalletProp){
    return (
        <div className="flex w-full items-center gap-3 rounded-lg bg-muted/50 px-3 py-2.5">
            <WalletInfo icon={Wallet} label="Montant dans le portefeuille" 
            value={wallet ? `${wallet.balance.toFixed(2)}€`: "Récupération du portefeuille impossible."} />
            <WalletInfo icon={Coins} label="Points utilisable" 
            value={loyaltyAccount ? `${loyaltyAccount.pointsBalance}pt${loyaltyAccount.pointsBalance==0||'s'}`
                : "Récupération du compte impossible."    
        } />
        </div>
    );
}

export function WalletInfo({ icon: Icon, label, value }:WalletInfoProps) {
    return (
        <div className="group flex flex-1 min-w-0 flex-col items-center gap-1.5 rounded-lg border border-transparent bg-muted/50 px-3 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:bg-background hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <Icon aria-hidden className="size-8 text-muted-foreground transition-all duration-200 group-hover:scale-110 group-hover:text-primary"/>
            <div className="flex w-full min-w-0 flex-col-reverse">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="truncate text-2xl font-semibold">{value}</dd>
            </div>
        </div>
        
    );
}