import type { LoyaltyAccount } from "@/entities/loyalty-account";
import {
    AdminInfoList,
    ClientInfoList,
    MerchantInfoList,
    UserIdentity,
    type Role,
    type UserProfile,
} from "@/entities/user";
import type { Wallet } from "@/entities/wallet";
import { routes } from "@/shared/config/routes";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { SegmentedLinks } from "@/shared/ui/segmented-links";
import { Separator } from "@/shared/ui/separator";
import { roleTabs } from "../config/roles";
import { availableRoles } from "../lib/roles";
import { AddRoleLink } from "./add-role-link";
import { ClientWallet } from "./client-wallet";

export interface ProfileCardProps {
    profile: UserProfile;
    role: Role;
    wallet: Wallet | null;
    loyaltyAccount: LoyaltyAccount | null;
}

export function ProfileCard({ profile, role, wallet, loyaltyAccount }: ProfileCardProps) {
    const tabs = availableRoles(profile).map((r) => {
        const { label, icon: Icon } = roleTabs[r];
        return {
            label,
            icon: <Icon />,
            href: `${routes.profile}?role=${r}`,
            active: r === role,
        };
    });

    return (
        <Card data-testid="profile-card">
            <CardHeader>
                <UserIdentity profile={profile} isVFP={!!profile.clientInfo && !!loyaltyAccount?.VFP} />
            </CardHeader>
            <Separator />
            <CardContent className="flex flex-col gap-4">
                <SegmentedLinks label="Choix du profil" items={tabs} />

                {role === "CLIENT" && (profile.clientInfo ? (
                    <div className="flex flex-col gap-6">
                        <ClientInfoList clientInfo={profile.clientInfo} />
                        <ClientWallet wallet={wallet} loyaltyAccount={loyaltyAccount} />
                    </div>
                ) : <AddRoleLink role={role} />)}

                {role === "MERCHANT" && (profile.merchantInfo
                    ? <MerchantInfoList merchantInfo={profile.merchantInfo} />
                    : <AddRoleLink role={role} />)}

                {role === "ADMIN" && profile.adminInfo && <AdminInfoList adminInfo={profile.adminInfo} />}
            </CardContent>
        </Card>
    );
}
