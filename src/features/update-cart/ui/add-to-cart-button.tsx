"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, ShoppingCart } from "lucide-react";
import { routes } from "@/shared/config/routes";
import { Button } from "@/shared/ui/button";
import { addToCartAction, replaceCartAndAddAction, type CartActionResult } from "../model/cart-actions";

interface AddToCartButtonProps {
    shopId: string;
    productId: string;
    productName: string;
    available: boolean;
}

export function AddToCartButton({ shopId, productId, productName, available }: AddToCartButtonProps) {
    const [isPending, startTransition] = useTransition();
    const [result, setResult] = useState<CartActionResult | null>(null);

    function run(action: () => Promise<CartActionResult>) {
        startTransition(async () => setResult(await action()));
    }

    if (!available) {
        return (
            <Button type="button" variant="outline" className="w-full" disabled>
                Indisponible
            </Button>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <Button
                type="button"
                className="w-full"
                disabled={isPending}
                aria-label={`Ajouter ${productName} au panier`}
                onClick={() => run(() => addToCartAction(shopId, productId))}
            >
                {result?.ok ? <Check /> : <ShoppingCart />}
                {result?.ok ? "Ajouté" : "Ajouter"}
            </Button>
            {result?.ok && (
                <Link href={routes.cart} className="text-center text-xs text-muted-foreground hover:underline">
                    Voir mon panier
                </Link>
            )}
            {result && !result.ok && (
                <div role="alert" className="flex flex-col gap-2 text-xs text-destructive">
                    <p>{result.message}</p>
                    {result.code === "CART_OTHER_SHOP" && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isPending}
                            onClick={() => run(() => replaceCartAndAddAction(shopId, productId))}
                        >
                            Vider mon panier et ajouter
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}
