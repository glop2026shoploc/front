import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getOrder, type Order } from "@/entities/order";
import { getShop } from "@/entities/shop";
import { getSessionClaims } from "@/entities/user";
import { routes } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { OrderDetails } from "@/widgets/order-details";

export const metadata: Metadata = {
    title: `Suivi de commande - ${siteConfig.name}`,
};

export const dynamic = "force-dynamic";

interface OrderPageProps {
    params: Promise<{ orderId: string }>;
}

export default async function OrderPage({ params }: OrderPageProps) {
    const session = await getSessionClaims();
    if (!session) {
        redirect(routes.signIn);
    }

    if (session.role !== "CLIENT") {
        return (
            <Layout>
                <Alert>
                    <AlertTitle>Page réservée aux clients</AlertTitle>
                    <AlertDescription>Seuls les clients peuvent suivre leurs commandes.</AlertDescription>
                </Alert>
            </Layout>
        );
    }

    const { orderId } = await params;
    let order: Order | null;
    try {
        order = await getOrder(orderId);
    } catch {
        return (
            <Layout>
                <Alert variant="destructive">
                    <AlertDescription>Impossible de charger votre commande pour le moment.</AlertDescription>
                </Alert>
            </Layout>
        );
    }

    if (!order) {
        return (
            <Layout>
                <Alert>
                    <AlertTitle>Commande introuvable</AlertTitle>
                    <AlertDescription>Cette commande n’existe pas ou ne vous appartient pas.</AlertDescription>
                </Alert>
            </Layout>
        );
    }

    const shop = await getShop(order.shopId).catch(() => null);

    return (
        <Layout>
            <OrderDetails order={order} shopName={shop?.name ?? "Commerce indisponible"} />
        </Layout>
    );
}

function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
            <Link href={routes.myOrders} className="text-sm text-muted-foreground hover:underline">
                ← Mes commandes
            </Link>
            <h1 className="text-2xl font-semibold">Suivi de commande</h1>
            {children}
        </div>
    );
}
