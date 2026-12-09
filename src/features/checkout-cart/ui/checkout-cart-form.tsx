"use client";

import { useState, useTransition } from "react";
import { cn } from "@/shared/lib/utils";
import { formatLoyaltyPoints, loyaltyPointsFor } from "@/shared/lib/loyalty";
import { paymentModeLabels, type PaymentMode } from "@/shared/lib/payment-mode";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import { checkoutCartAction } from "../model/checkout-cart-action";

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

interface CheckoutCartFormProps {
    total: number;
    pointsTotal: number | null;
    disabled?: boolean;
}

export function CheckoutCartForm({ total, pointsTotal, disabled = false }: CheckoutCartFormProps) {
    const [paymentMode, setPaymentMode] = useState<PaymentMode>("WALLET");
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const earnedPoints = loyaltyPointsFor(total);
    const canPay = !disabled && !(paymentMode === "POINTS" && pointsTotal === null);
    const amount = paymentMode === "POINTS" ? `${pointsTotal} pts` : euros.format(total);

    function pay() {
        setError(null);
        startTransition(async () => {
            // En cas de succès, l'action redirige vers « Mes commandes » et ne revient pas
            const result = await checkoutCartAction(paymentMode);
            setError(result.message);
        });
    }

    return (
        <Card className="[--card-spacing:--spacing(6)]">
            <CardHeader>
                <CardTitle className="text-lg">Paiement</CardTitle>
            </CardHeader>
            <CardContent>
                <fieldset className="flex flex-col gap-2" disabled={disabled || isPending}>
                    <legend className="mb-2 text-sm font-medium">Payer avec</legend>
                    <PaymentOption
                        mode="WALLET"
                        selected={paymentMode === "WALLET"}
                        onSelect={setPaymentMode}
                        amount={euros.format(total)}
                        hint={earnedPoints > 0 ? `Vous rapporte ${formatLoyaltyPoints(earnedPoints)}` : undefined}
                    />
                    <PaymentOption
                        mode="POINTS"
                        selected={paymentMode === "POINTS"}
                        onSelect={setPaymentMode}
                        amount={pointsTotal === null ? "—" : `${pointsTotal} pts`}
                        hint={
                            pointsTotal === null
                                ? "Un article de votre panier ne peut pas être payé en points."
                                : "Payée en points, cette commande ne rapporte pas de points."
                        }
                        disabled={pointsTotal === null}
                    />
                </fieldset>
            </CardContent>
            <CardFooter className="flex flex-col items-stretch gap-2">
                {disabled && (
                    <p className="text-sm text-muted-foreground">Retirez les articles indisponibles avant de payer.</p>
                )}
                <Button type="button" disabled={!canPay || isPending} onClick={pay}>
                    {isPending ? "Paiement…" : `Payer ${amount}`}
                </Button>
                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
            </CardFooter>
        </Card>
    );
}

interface PaymentOptionProps {
    mode: PaymentMode;
    selected: boolean;
    onSelect: (mode: PaymentMode) => void;
    amount: string;
    hint?: string;
    disabled?: boolean;
}

function PaymentOption({ mode, selected, onSelect, amount, hint, disabled = false }: PaymentOptionProps) {
    return (
        <label
            className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
                "has-checked:border-primary has-checked:bg-primary/5 has-disabled:cursor-not-allowed has-disabled:opacity-60"
            )}
        >
            <input
                type="radio"
                name="paymentMode"
                value={mode}
                checked={selected}
                onChange={() => onSelect(mode)}
                disabled={disabled}
                className="accent-primary"
            />
            <span className="flex flex-1 flex-col">
                <span className="block font-medium first-letter:uppercase">{paymentModeLabels[mode]}</span>
                {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
            </span>
            <span className="font-medium">{amount}</span>
        </label>
    );
}