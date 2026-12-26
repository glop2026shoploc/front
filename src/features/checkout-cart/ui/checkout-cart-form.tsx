"use client";

import { useState, useTransition } from "react";
import { cn } from "@/shared/lib/utils";
import { formatLoyaltyPoints, loyaltyPointsFor } from "@/shared/lib/loyalty";
import { paymentModeLabels, type PaymentMode } from "@/shared/lib/payment-mode";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import { checkoutCartAction } from "../model/checkout-cart-action";
import Link from "next/link";
import {routes} from "@/shared/config/routes";
import {formatEuros, formatPoints} from "@/shared/lib/format";

interface CheckoutCartFormProps {
    total: number;
    pointsTotal: number | null;
    walletBalance: number | null;
    pointsBalance: number | null;
    disabled?: boolean;
}
function walletBlockedReason(total: number, walletBalance: number | null): string | null {
    if (walletBalance === null) {
        return "Le solde de votre portefeuille est indisponible pour le moment.";
    }
    if (walletBalance < total) {
        return `Solde insuffisant : vous avez ${formatEuros(walletBalance)} sur les ${formatEuros(total)} nécessaires.`;
    }
    return null;
}

function pointsBlockedReason(pointsTotal: number | null, pointsBalance: number | null): string | null {
    if (pointsTotal === null) {
        return "Un article de votre panier ne peut pas être payé en points.";
    }
    if (pointsBalance === null) {
        return "Votre solde de points est indisponible pour le moment.";
    }
    if (pointsBalance < pointsTotal) {
        return `Solde insuffisant : vous avez ${formatPoints(pointsBalance)} sur les ${formatPoints(pointsBalance)} nécessaires.`;
    }
    return null;
}

export function CheckoutCartForm({ total, pointsTotal, walletBalance, pointsBalance, disabled = false }: CheckoutCartFormProps) {
    const blockedReason: Record<PaymentMode, string | null> = {
        WALLET: walletBlockedReason(total, walletBalance),
        POINTS: pointsBlockedReason(pointsTotal, pointsBalance),
    };
    // Si le portefeuille ne suffit pas mais que les points oui, on propose directement les points
    const [paymentMode, setPaymentMode] = useState<PaymentMode>(
        blockedReason.WALLET !== null && blockedReason.POINTS === null ? "POINTS" : "WALLET"
    );
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const earnedPoints = loyaltyPointsFor(total);
    const canPay = !disabled && blockedReason[paymentMode] === null;
    const pointsAmount = pointsTotal === null ? "—" : formatPoints(pointsTotal);
    const amount = paymentMode === "POINTS" ? pointsAmount : formatEuros(total);
    const canRecharge = walletBalance !== null && walletBalance < total;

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
                        amount={formatEuros(total)}
                        hint={
                            blockedReason.WALLET ??
                            `Solde : ${formatEuros(walletBalance ?? 0)}.` +
                            (earnedPoints > 0 ? ` Vous rapporte ${formatLoyaltyPoints(earnedPoints)}.` : "")
                        }
                        disabled={blockedReason.WALLET !== null}
                    />
                    <PaymentOption
                        mode="POINTS"
                        selected={paymentMode === "POINTS"}
                        onSelect={setPaymentMode}
                        amount={pointsAmount}
                        hint={
                            blockedReason.POINTS ??
                            `Solde : ${formatPoints(pointsBalance ?? 0)}. Payée en points, cette commande ne rapporte pas de points.`
                        }
                        disabled={blockedReason.POINTS !== null}
                    />
                </fieldset>
            </CardContent>
            <CardFooter className="flex flex-col items-stretch gap-2">
                {disabled && (
                    <p className="text-sm text-muted-foreground">Retirez les articles indisponibles avant de payer.</p>
                )}
                {canRecharge && (
                    <Link href={routes.wallet} className="text-sm text-primary underline-offset-4 hover:underline">
                        Recharger mon portefeuille
                    </Link>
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