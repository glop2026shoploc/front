import Link from "next/link";
import type { Role } from "@/entities/user";
import { routes } from "@/shared/config/routes";
import { buttonVariants } from "@/shared/ui/button";
import { roleTabs } from "../config/roles";

export interface AddRoleLinkProps {
    role: Role;
}

export function AddRoleLink({ role }: AddRoleLinkProps) {
    return (
        <Link
            href={`${routes.signUp}?role=${role === "MERCHANT" ? "shopkeeper" : "client"}`}
            className={buttonVariants({ size: "sm", className: "self-start" })}
        >
            Ajouter un profil {roleTabs[role].label.toLowerCase()}
        </Link>
    );
}
