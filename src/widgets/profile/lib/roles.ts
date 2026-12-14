import type { Role, UserProfile } from "@/entities/user";

/** Onglets affichés : client et commerçant toujours (pour pouvoir ajouter le profil), admin seulement si l'utilisateur l'est. */
export function availableRoles(profile: UserProfile): Role[] {
    return (["CLIENT", "MERCHANT", "ADMIN"] as const).filter(
        (r) => r !== "ADMIN" || profile.roles.includes(r),
    );
}

export function resolveActiveRole(requested: string | undefined, profile: UserProfile): Role {
    const allowed = availableRoles(profile);
    return allowed.find((r) => r === requested) ?? profile.roles[0];
}
