import Link from "next/link";
import { AlertTriangle, ShoppingCart } from "lucide-react";
import { routes } from "@/shared/config/routes";
import {getCart, cartPointsTotal, type Cart, type CartItem, isPayableWithPoints} from "@/entities/cart";
import { getShop } from "@/entities/shop";
import { getShopProducts, ProductImage } from "@/entities/product";
import { getWallet } from "@/entities/wallet";
import { getMyLoyaltyAccount } from "@/entities/loyalty-account";
import { CheckoutCartForm } from "@/features/checkout-cart";
import { CartItemControls, ClearCartButton } from "@/features/update-cart";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { buttonVariants } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export async function CartDetails() {
    let cart: Cart;
    try {
        cart = await getCart();
    } catch (error) {
        return (
            <CartLayout>
                <Alert variant="destructive">
                    <AlertTriangle />
                    <AlertTitle>Impossible de charger votre panier</AlertTitle>
                    <AlertDescription>{error instanceof Error ? error.message : "Réessayez plus tard."}</AlertDescription>
                </Alert>
            </CartLayout>
        );
    }

    if (cart.items.length === 0 || !cart.shopId) {
        return (
            <CartLayout>
                <Card className="[--card-spacing:--spacing(6)]">
                    <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
                        <ShoppingCart className="size-8 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Votre panier est vide.</p>
                        <Link href={routes.shops} className={buttonVariants({ variant: "outline" })}>
                            Voir les commerçants
                        </Link>
                    </CardContent>
                </Card>
            </CartLayout>
        );
    }

    const [shop, products, walletBalance, pointsBalance] = await Promise.all([
        getShop(cart.shopId).catch(() => null),
        getShopProducts(cart.shopId).catch(() => []),
        getWallet()
            .then((wallet) => wallet.balance)
            .catch(() => null),
        getMyLoyaltyAccount()
            .then((account) => account?.pointsBalance ?? 0)
            .catch(() => null),
    ]);
    const imageUrls = new Map(products.map((product) => [product.productId, product.imageUrl]));
    const unavailableItems = cart.items.filter((item) => !item.available);

    return (
        <CartLayout>
            {unavailableItems.length > 0 && (
                <Alert variant="destructive">
                    <AlertTriangle />
                    <AlertTitle>
                        {unavailableItems.length === 1
                            ? "Un article de votre panier n'est plus disponible"
                            : `${unavailableItems.length} articles de votre panier ne sont plus disponibles`}
                    </AlertTitle>
                    <AlertDescription>
                        {unavailableItems.map((item) => item.name).join(", ")} : non compté(s) dans le total. Retirez-les
                        ou réduisez la quantité.
                    </AlertDescription>
                </Alert>
            )}

            <Card className="[--card-spacing:--spacing(6)]">
                <CardHeader>
                    <CardTitle className="text-lg">
                        {shop ? (
                            <>
                                Commande chez{" "}
                                <Link href={routes.shop(cart.shopId)} className="hover:underline">
                                    {shop.name}
                                </Link>
                            </>
                        ) : (
                            "Mes articles"
                        )}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Article</TableHead>
                                <TableHead>Prix unitaire</TableHead>
                                <TableHead>Quantité</TableHead>
                                <TableHead className="text-right">Sous-total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {cart.items.map((item) => (
                                <TableRow key={item.productId} data-testid="cart-item">
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <ProductImage name={item.name} imageUrl={imageUrls.get(item.productId)} />
                                            <div className="flex flex-col items-start gap-1">
                                                {item.name}
                                                {!item.available && <AvailabilityBadge item={item} />}
                                            </div>
                                            <div className="flex flex-col items-start gap-1">
                                                {!item.available && <AvailabilityBadge item={item} />}
                                                {item.available && !isPayableWithPoints(item) && (
                                                    <Badge className={"border-red-200 bg-red-50"} variant="outline">Non payable en points</Badge>
                                                )}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{euros.format(item.unitPrice)}</TableCell>
                                    <TableCell>
                                        <CartItemControls
                                            productId={item.productId}
                                            productName={item.name}
                                            quantity={item.quantity}
                                            availableQuantity={item.availableQuantity}
                                        />
                                    </TableCell>
                                    <TableCell className={item.available ? "text-right" : "text-right text-muted-foreground line-through"}>
                                        {euros.format(item.lineTotal)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TableCell colSpan={3} className="font-medium">
                                    Total
                                </TableCell>
                                <TableCell className="text-right font-medium" data-testid="cart-total">
                                    {euros.format(cart.total)}
                                </TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </CardContent>
            </Card>

            <CheckoutCartForm
                total={cart.total}
                pointsTotal={cartPointsTotal(cart)}
                walletBalance={walletBalance}
                pointsBalance={pointsBalance}
                disabled={cart.hasUnavailableItems}
            />

            <div className="flex justify-between gap-3">
                <ClearCartButton />
                <Link href={routes.shop(cart.shopId)} className={buttonVariants({ variant: "ghost" })}>
                    Continuer mes achats
                </Link>
            </div>
        </CartLayout>
    );
}

function AvailabilityBadge({ item }: { item: CartItem }) {
    return (
        <Badge variant="destructive">
            {item.availableQuantity === 0 ? "Plus disponible" : `Plus que ${item.availableQuantity} en stock`}
        </Badge>
    );
}

function CartLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
            <h1 className="font-heading text-2xl leading-snug font-medium">Mon panier</h1>
            {children}
        </div>
    );
}