import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionClaims } from "@/entities/user";
import { routes } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site";
import { ProductPhotosAdmin } from "@/widgets/product-photos-admin";

export const metadata: Metadata = {
    title: `Photos des produits - ${siteConfig.name}`,
};

export const dynamic = "force-dynamic";

interface ProductPhotosPageProps {
    searchParams: Promise<{ shopId?: string }>;
}

export default async function ProductPhotosPage({ searchParams }: ProductPhotosPageProps) {
    const session = await getSessionClaims();
    if (session?.role !== "ADMIN" || !session.cityId) {
        redirect(routes.adminSignIn);
    }

    const { shopId } = await searchParams;

    return <ProductPhotosAdmin cityId={session.cityId} shopId={shopId} />;
}
