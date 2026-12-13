import { getMyLoyaltyAccount } from "@/entities/loyalty-account";
import {getProfile, Role} from "@/entities/user";
import { getWallet } from "@/entities/wallet";
import { ProfileCard } from "./profile-card";

export interface ProfileProps {
    role?: string;
}

export async function Profile({ role }: ProfileProps) {
    const [profile, wallet, loyaltyAccount] = await Promise.all([
        getProfile(),
        getWallet().catch(() => null),
        getMyLoyaltyAccount().catch(() => null),
    ]);
    const isAllowed = (r?: string): r is Role =>
        r === "CLIENT" || r === "MERCHANT" || (r === "ADMIN" && profile.roles.includes(r));
    const activeRole: Role = isAllowed(role) ? role : profile.roles[0];
    return <ProfileCard profile={profile} role={activeRole} wallet={wallet} loyaltyAccount={loyaltyAccount}/>;
}
