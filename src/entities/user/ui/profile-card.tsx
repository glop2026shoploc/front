import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import type { Role, UserProfile } from "../model/types";
import { SegmentedLinks } from "@/shared/ui/segmented-links";
import Link from "next/link";
import { MailIcon, ShieldIcon, StoreIcon, UserIcon } from "lucide-react";
import { routes } from "@/shared/config/routes";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Separator } from "@/shared/ui/separator";
import { ClientProfileCard } from "../client/ui/client-profile";
import { MerchantProfileCard } from "../merchant/ui/merchant-profile";
import { AdminProfileCard } from "../admin/ui/admin-profile";
import { ReactNode } from "react";
import { Button, buttonVariants } from "@/shared/ui/button";
import { redirect } from "next/dist/server/api-utils";
import { Wallet } from "@/entities/wallet";
import { LoyaltyAccount } from "@/entities/loyalty-account";

export interface ProfileProps {
    profile: UserProfile;
    wallet: Wallet|null;
    loyaltyAccount: LoyaltyAccount|null;
    role: Role;
}

export interface AddRoleProfileProps {
    role: Role;
}

export function ProfileCard({ profile,role,loyaltyAccount,wallet }: ProfileProps) {
    const map: Map<Role, { label: string; icon: ReactNode }> = new Map<Role, { label: string; icon: ReactNode }>([
                            ["CLIENT",   { label: "Client",         icon: <UserIcon /> }],
                            ["MERCHANT", { label: "Commerçant",     icon: <StoreIcon /> }],
                            ["ADMIN",    { label: "Administrateur", icon: <ShieldIcon /> }],
                        ]);
    const tabs = Array.from(map.keys())
    .filter((r)=>               
        r==="CLIENT" 
    || r==="MERCHANT" 
    || profile.roles.includes(r)
    )
    .map((r) => ({
        ...map.get(r)!,
        href: `${routes.profile}?role=${r}`,
        active: r === role,
    }));
    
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
                <div className="flex flex-col gap-2">

                        <SegmentedLinks
                            label="Choix du profil"
                            items={tabs}
                        />
                    </div>
                    {role === "CLIENT" && (profile.clientInfo ? <ClientProfileCard clientInfo={profile.clientInfo}
                        wallet={wallet}
                        loyaltyAccount={loyaltyAccount}
                    /> : <RedirectAddRoleButton role={role}/>)}
                    {role === "MERCHANT" && (profile.merchantInfo ? <MerchantProfileCard merchantInfo={profile.merchantInfo}/>:<RedirectAddRoleButton role={role}/>)}
                    {role === "ADMIN" && profile.adminInfo && <AdminProfileCard adminInfo={profile.adminInfo}/>}
            </CardContent>
        </Card>
    );
}

function RedirectAddRoleButton({role}:AddRoleProfileProps){
    return <dl className="grid gap-2 sm:grid-cols-2">
            <Link href={`${routes.signUp}?role=${role === "MERCHANT" ? "shopkeeper" : "client"}`} className={buttonVariants({ size: "sm" })}>
                Ajouter un profile {role}
            </Link>
        </dl>
}
