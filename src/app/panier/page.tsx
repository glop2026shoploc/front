import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionClaims } from "@/entities/user";
import { routes } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site";
import { CartDetails } from "@/widgets/cart";

export const metadata: Metadata = {
    title: `Mon panier - ${siteConfig.name}`,
};

export const dynamic = "force-dynamic";

export default async function CartPage() {
    const session = await getSessionClaims();
    if (!session) {
        redirect(routes.signIn);
    }
    if (session.role !== "CLIENT") {
        redirect(routes.home);
    }

    return <CartDetails />;
}
