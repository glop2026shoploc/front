import Link from "next/link";
import { User } from "lucide-react";
import { cn } from "cn";
import { routes } from "@/shared/config/routes";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";

interface ProfileLinkProps {
    imageUrl: string | null;
    isVFP?: boolean;
}

export function ProfileLink({ imageUrl, isVFP = false }: ProfileLinkProps) {
    return (
        <Link
            href={routes.profile}
            aria-label={isVFP ? "Mon profil (client VFP)" : "Mon profil"}
            title={isVFP ? "Client VFP" : undefined}
            className="rounded-full"
        >
            <Avatar
                data-vfp={isVFP || undefined}
                className={cn(isVFP && "ring-2 ring-amber-400 ring-offset-2 ring-offset-background shadow-[0_0_8px] shadow-amber-400/50")}
            >
                {imageUrl && <AvatarImage src={imageUrl} alt="" />}
                <AvatarFallback>
                    <User aria-hidden className="size-4" />
                </AvatarFallback>
            </Avatar>
        </Link>
    );
}
