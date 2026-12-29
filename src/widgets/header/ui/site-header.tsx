import Link from "next/link";
import { Package, ShoppingCart } from "lucide-react";
import { routes } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site";
import { buttonVariants } from "@/shared/ui/button";
import { getProfile, getSession, getSessionClaims } from "@/entities/user";
import { LogoutButton } from "@/features/logout";
import { ProfileLink } from "./profile-link";
import { getCart, type Cart } from "@/entities/cart";
import { getMyLoyaltyAccount } from "@/entities/loyalty-account";

async function getCartSummary(): Promise<Cart | null> {
    try {
        return await getCart();
    } catch {
        return null;
    }
}

export async function SiteHeader() {
    const isLoggedIn = !!(await getSession());
    const session = await getSessionClaims();
    const isClient = session?.role === "CLIENT";
    const [profile, cart, loyaltyAccount] = await Promise.all([
        isLoggedIn ? getProfile() : undefined,
        isClient ? getCartSummary() : null,
        isClient ? getMyLoyaltyAccount().catch(() => null) : null,
    ]);
    return (
        <header className="border-b">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:gap-4">
                <Link href={routes.home} className="flex items-center gap-2.5 text-sm font-medium sm:text-base">
                    {siteConfig.name}
                </Link>
                <nav aria-label="Compte" className="flex items-center gap-2 text-sm sm:gap-3">
                    {session?.role === "CLIENT" && (
                        <Link href={routes.shops} className="font-medium hover:underline">
                            Commerçants
                        </Link>
                    )}

                    {
                        session?.role === "CLIENT" && (
                            <Link href={routes.myOrders} className="flex items-center gap-1 font-medium hover:underline">
                                <Package className="size-4" />
                                <span className="sr-only sm:not-sr-only">Mes commandes</span>
                            </Link>
                        )
                    }

                    {session?.role === "CLIENT" && (
                        <Link href={routes.cart} className="relative flex items-center gap-1 font-medium hover:underline">
                            <ShoppingCart className="size-4" />
                            <span className="sr-only sm:not-sr-only">Panier</span>
                            {cart && cart.itemCount > 0 && ` (${cart.itemCount})`}
                            {cart?.hasUnavailableItems && (
                                <span
                                    className="absolute -top-1 -left-1.5 size-2 rounded-full bg-destructive"
                                    aria-label="Un article de votre panier n'est plus disponible"
                                    title="Un article de votre panier n'est plus disponible"
                                />
                            )}
                        </Link>
                    )}
                    {
                        isLoggedIn? (
                        <>
                        <ProfileLink imageUrl={profile?.userImageUrl ?? null} isVFP={!!loyaltyAccount?.VFP} />
                        <LogoutButton />
                        </>
                        )
                        :
                            
                        <>
                            <Link href={routes.signUp} className="font-medium hover:underline">
                            Créer un compte
                            </Link>
                            <Link href={routes.signIn} className={buttonVariants({ variant: "outline", size: "lg" })}>
                                Se connecter
                            </Link>
                        
                        </>
                    }
                    
                </nav>
            </div>
        </header>
    );
}