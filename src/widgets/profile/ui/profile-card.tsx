import { MailIcon } from "lucide-react";
import type { LoyaltyAccount } from "@/entities/loyalty-account";
import {
    AdminInfoList,
    ClientInfoList,
    MerchantInfoList,
    type Role,
    type UserProfile,
} from "@/entities/user";
import type { Wallet } from "@/entities/wallet";
import { routes } from "@/shared/config/routes";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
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
            <CardHeader className="flex items-center gap-4">
                <Avatar className="size-16">
                    {profile.userImageUrl && <AvatarImage src={profile.userImageUrl} alt="" />}
                    <AvatarFallback className="text-lg font-medium">
                        {profile.firstName.charAt(0)}{profile.lastName.charAt(0)}
                    </AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-1">
                    <CardTitle className="text-xl">{profile.firstName} {profile.lastName}</CardTitle>
                    <CardDescription className="flex items-center gap-1.5">
                        <MailIcon aria-hidden className="size-4" />
                        {profile.email}
                    </CardDescription>
                </div>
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
