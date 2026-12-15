"use client";

import { useState, useTransition } from "react";
import { Button } from "@/shared/ui/button";
import { clearCartAction } from "../model/cart-actions";

export function ClearCartButton() {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    return (
        <div className="flex flex-col gap-1">
            <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() =>
                    startTransition(async () => {
                        const result = await clearCartAction();
                        setError(result.ok ? null : result.message);
                    })
                }
            >
                Vider le panier
            </Button>
            {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        </div>
    );
}
