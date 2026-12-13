import Link from "next/link";
import { User } from "lucide-react";
import { routes } from "@/shared/config/routes";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";

interface ProfileLinkProps {
    imageUrl: string | null;
}

export function ProfileLink({ imageUrl }: ProfileLinkProps) {
    return (
        <Link href={routes.profile} aria-label="Mon profil" className="rounded-full">
            <Avatar>
                {imageUrl && <AvatarImage src={imageUrl} alt="" />}
                <AvatarFallback>
                    <User aria-hidden className="size-4" />
                </AvatarFallback>
            </Avatar>
        </Link>
    );
}
