import { getMyLoyaltyAccount } from "@/entities/loyalty-account";
import {getProfile} from "@/entities/user";
import { getWallet } from "@/entities/wallet";
import { ProfileCard } from "./profile-card";
import {resolveActiveRole} from "@/widgets/profile/lib/roles";

export interface ProfileProps {
    role?: string;
}

export async function Profile({ role }: ProfileProps) {
    const [profile, wallet, loyaltyAccount] = await Promise.all([
        getProfile(),
        getWallet().catch(() => null),
        getMyLoyaltyAccount().catch(() => null),
    ]);

    return <ProfileCard profile={profile} role={resolveActiveRole(role, profile)} wallet={wallet} loyaltyAccount={loyaltyAccount}/>;
}
