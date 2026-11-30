import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionClaims } from "@/entities/user";
import { routes } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site";
import { ShopValidation } from "@/widgets/shop-validation";

export const metadata: Metadata = {
    title: `Validation des commerces - ${siteConfig.name}`,
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
    const session = await getSessionClaims();
    if (session?.role !== "ADMIN") {
        redirect(routes.adminSignIn);
    }

    return <ShopValidation />;
}
