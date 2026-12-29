import { getSessionClaims } from "@/entities/user";
import { routes } from "@/shared/config/routes";
import { formatLoyaltyPoints } from "@/shared/lib/loyalty";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { redirect } from "next/navigation";
import {getMyOrders, Order} from "@/entities/order";
import {getShop, Shop} from "@/entities/shop";
import {OrderList} from "@/widgets/order-list";

interface MyOrdersPageProps {
    searchParams: Promise<{ paiement?: string; points?: string }>;
}

export default async function MyOrdersPage({ searchParams }: MyOrdersPageProps) {
    const session = await getSessionClaims();
    if (!session) {
        redirect(routes.signIn);
    }

    if (session.role !== "CLIENT") {
        return (
            <Layout>
                <Alert>
                    <AlertTitle>Page réservée aux clients</AlertTitle>
                    <AlertDescription>Seuls les clients peuvent consulter leurs commandes.</AlertDescription>
                </Alert>
            </Layout>
        );
    }

    let orders: Order[];
    try {
        orders = await getMyOrders();
    } catch (error) {
        return (
            <Layout>
                <Alert variant="destructive">
                    <AlertDescription>Impossible de charger vos commandes pour le moment.</AlertDescription>
                </Alert>
            </Layout>
        );
    }

    if (orders.length === 0) {
        return (
            <Layout>
                <Alert>
                    <AlertTitle>Aucune commande</AlertTitle>
                    <AlertDescription>Vous n’avez encore passé aucune commande.</AlertDescription>
                </Alert>
            </Layout>
        )
    }

    // Après un paiement, le checkout redirige vers /my-orders?paiement=ok&points=N
    const { paiement, points } = await searchParams;
    const earnedPoints = Number.parseInt(points ?? "", 10);

    const shopIds = [...new Set(orders.map((order) => order.shopId))];
    const shops = await Promise.all(shopIds.map((shopId) => getShop(shopId).catch(() => null)));
    const shopNameById = new Map(
        shops.filter((shop): shop is Shop => shop !== null).map((shop) => [shop.shopId, shop.name])
    );

    return (
        <Layout>
            {paiement === "ok" && (
                <PaymentConfirmation earnedPoints={Number.isNaN(earnedPoints) ? 0 : earnedPoints} />
            )}
            <OrderList
                orders={orders.map((order) => ({
                    order,
                    shopName: shopNameById.get(order.shopId) ?? "Commerce indisponible",
                }))}
            />
        </Layout>
    );
}

function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold">Mes commandes</h1>
                <p className="text-sm text-muted-foreground">Suivez vos commandes, de la préparation au retrait.</p>
            </div>
            {children}
        </div>
    );
}

/** Bandeau affiché juste après le paiement du panier. */
function PaymentConfirmation({ earnedPoints }: { earnedPoints: number }) {
    return (
        <Alert data-testid="payment-confirmation">
            <AlertTitle>Paiement effectué</AlertTitle>
            <AlertDescription>
                {earnedPoints > 0
                    ? `Vous avez gagné ${formatLoyaltyPoints(earnedPoints)}.`
                    : "Votre commande a bien été enregistrée."}
            </AlertDescription>
        </Alert>
    );
}