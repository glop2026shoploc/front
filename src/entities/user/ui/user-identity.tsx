import { MailIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import type { UserProfile } from "../model/types";

export interface UserIdentityProps {
    profile: Pick<UserProfile, "userImageUrl" | "firstName" | "lastName" | "email">;
}

/** Avatar, nom et e-mail de l'utilisateur. */
export function UserIdentity({ profile }: UserIdentityProps) {
    return (
        <div className="flex items-center gap-4">
            <Avatar className="size-16">
                {profile.userImageUrl && <AvatarImage src={profile.userImageUrl} alt="" />}
                <AvatarFallback className="text-lg font-medium">
                    {profile.firstName.charAt(0)}{profile.lastName.charAt(0)}
                </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
                <p className="text-xl font-medium">{profile.firstName} {profile.lastName}</p>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MailIcon aria-hidden className="size-4" />
                    {profile.email}
                </p>
            </div>
        </div>
    );
}
