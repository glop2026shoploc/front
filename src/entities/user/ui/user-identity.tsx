import { CrownIcon, MailIcon } from "lucide-react";
import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import type { UserProfile } from "../model/types";

export interface UserIdentityProps {
    profile: Pick<UserProfile, "userImageUrl" | "firstName" | "lastName" | "email">;
    isVFP?: boolean;
}

/** Avatar, nom et e-mail de l'utilisateur. */
export function UserIdentity({ profile, isVFP = false }: UserIdentityProps) {
    return (
        <div className="flex items-center gap-4">
            <Avatar
                data-testid="user-avatar"
                data-vfp={isVFP || undefined}
                className={cn(
                    "size-16",
                    isVFP && "ring-3 ring-amber-400 ring-offset-2 ring-offset-card shadow-[0_0_12px] shadow-amber-400/50",
                )}
            >
                {profile.userImageUrl && <AvatarImage src={profile.userImageUrl} alt="" />}
                <AvatarFallback className="text-lg font-medium">
                    {profile.firstName.charAt(0)}{profile.lastName.charAt(0)}
                </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
                <p className="flex items-center gap-2 text-xl font-medium">
                    {profile.firstName} {profile.lastName}
                    {isVFP && (
                        <Badge className="border-amber-400 bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                            <CrownIcon aria-hidden />
                            VFP
                        </Badge>
                    )}
                </p>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MailIcon aria-hidden className="size-4" />
                    {profile.email}
                </p>
            </div>
        </div>
    );
}
