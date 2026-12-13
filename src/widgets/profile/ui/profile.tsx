import { getMyLoyaltyAccount } from "@/entities/loyalty-account";
import { getProfile, ProfileCard, type Role } from "@/entities/user";
import { getWallet } from "@/entities/wallet";

export interface ProfileProps {
    role?: string;
}

export async function Profile({ role }: ProfileProps) {
    const profile = await getProfile();
    const wallet = await getWallet();
    const loyalty = await getMyLoyaltyAccount();
    const isAllowed = (r?: string): r is Role =>
        r === "CLIENT" || r === "MERCHANT" || (r === "ADMIN" && profile.roles.includes(r));
    const activeRole: Role = isAllowed(role) ? role : profile.roles[0];
    return <ProfileCard profile={profile} role={activeRole} wallet={wallet} loyaltyAccount={loyalty}/>;
}
