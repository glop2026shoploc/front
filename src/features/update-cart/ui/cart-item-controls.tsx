"use client";

import { useState, useTransition } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
    removeFromCartAction,
    updateCartItemQuantityAction,
    type CartActionResult,
} from "../model/cart-actions";

interface CartItemControlsProps {
    productId: string;
    productName: string;
    quantity: number;
    availableQuantity: number;
}

export function CartItemControls({ productId, productName, quantity, availableQuantity }: CartItemControlsProps) {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    function run(action: () => Promise<CartActionResult>) {
        startTransition(async () => {
            const result = await action();
            setError(result.ok ? null : result.message);
        });
    }

    return (
        <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
                <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    disabled={isPending}
                    aria-label={`Retirer un ${productName}`}
                    onClick={() => run(() => updateCartItemQuantityAction(productId, quantity - 1))}
                >
                    <Minus />
                </Button>
                <span className="w-6 text-center tabular-nums" aria-label={`Quantité de ${productName}`}>
                    {quantity}
                </span>
                <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    disabled={isPending || quantity >= availableQuantity}
                    aria-label={`Ajouter un ${productName}`}
                    onClick={() => run(() => updateCartItemQuantityAction(productId, quantity + 1))}
                >
                    <Plus />
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    disabled={isPending}
                    aria-label={`Supprimer ${productName} du panier`}
                    onClick={() => run(() => removeFromCartAction(productId))}
                    className="ml-1 text-muted-foreground hover:text-destructive"
                >
                    <Trash2 />
                </Button>
            </div>
            {error && (
                <p role="alert" className="text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}
