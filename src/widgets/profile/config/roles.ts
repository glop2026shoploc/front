import { ShieldIcon, StoreIcon, UserIcon, type LucideIcon } from "lucide-react";
import type { Role } from "@/entities/user";

export const roleTabs: Record<Role, { label: string; icon: LucideIcon }> = {
    CLIENT: { label: "Client", icon: UserIcon },
    MERCHANT: { label: "Commerçant", icon: StoreIcon },
    ADMIN: { label: "Administrateur", icon: ShieldIcon },
};
