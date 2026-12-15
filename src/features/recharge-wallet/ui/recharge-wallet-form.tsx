"use client";

import { useState } from "react";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { rechargeWalletAction, type RechargeWalletResponse } from "../model/recharge-wallet-action";

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

const initialFormState = {
    amount: "",
    cardHolder: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
};

interface RechargeWalletFormProps {
    balance: number;
    maxBalance: number;
}

// Paiement CB simulé : on vérifie seulement le format de la carte, seul le montant part au serveur.
function checkForm(form: typeof initialFormState, maxAmount: number, maxBalance: number): string | undefined {
    const amount = Number(form.amount.replace(",", "."));
    if (!/^\d+([.,]\d{1,2})?$/.test(form.amount) || amount <= 0) {
        return "Le montant doit être un nombre positif, avec 2 décimales au plus.";
    }
    if (amount > maxAmount) {
        return `Le solde ne peut pas dépasser ${euros.format(maxBalance)}. Vous pouvez ajouter ${euros.format(maxAmount)} au plus.`;
    }
    if (!form.cardHolder.trim()) {
        return "Le nom du titulaire de la carte est obligatoire.";
    }
    if (!/^\d{16}$/.test(form.cardNumber.replace(/\s/g, ""))) {
        return "Le numéro de carte doit contenir 16 chiffres.";
    }
    const expiry = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(form.expiry);
    if (!expiry) {
        return "La date d'expiration doit être au format MM/AA.";
    }
    const now = new Date();
    const year = 2000 + Number(expiry[2]);
    const month = Number(expiry[1]);
    if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
        return "La carte est expirée.";
    }
    if (!/^\d{3}$/.test(form.cvc)) {
        return "Le cryptogramme doit contenir 3 chiffres.";
    }
    return undefined;
}

export function RechargeWalletForm({ balance, maxBalance }: RechargeWalletFormProps) {
    const [form, setForm] = useState(initialFormState);
    const [result, setResult] = useState<RechargeWalletResponse | null>(null);
    const [isPending, setIsPending] = useState(false);
    const maxAmount = maxBalance - balance;

    return (
        <form
            noValidate
            onSubmit={async (event) => {
                event.preventDefault();
                const error = checkForm(form, maxAmount, maxBalance);
                if (error) {
                    setResult({ success: false, message: error });
                    return;
                }
                setIsPending(true);
                const outcome = await rechargeWalletAction(Number(form.amount.replace(",", ".")));
                setIsPending(false);
                setResult(outcome);
                if (outcome.success) {
                    setForm(initialFormState);
                }
            }}
            className="flex flex-col gap-4"
        >
            {result && !result.success && (
                <Alert variant="destructive">
                    <AlertDescription>{result.message}</AlertDescription>
                </Alert>
            )}
            {result?.success && (
                <Alert>
                    <AlertDescription>
                        Recharge effectuée. Nouveau solde : {euros.format(result.balance)}.
                    </AlertDescription>
                </Alert>
            )}

            <Field>
                <Label htmlFor="amount">Montant à ajouter (€)</Label>
                <Input
                    id="amount"
                    inputMode="decimal"
                    placeholder="20,00"
                    value={form.amount}
                    onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                />
                <p className="text-xs text-muted-foreground">
                    Vous pouvez ajouter {euros.format(maxAmount)} au plus.
                </p>
            </Field>

            <Field>
                <Label htmlFor="card-holder">Titulaire de la carte</Label>
                <Input
                    id="card-holder"
                    autoComplete="cc-name"
                    value={form.cardHolder}
                    onChange={(e) => setForm((prev) => ({ ...prev, cardHolder: e.target.value }))}
                />
            </Field>
            <Field>
                <Label htmlFor="card-number">Numéro de carte</Label>
                <Input
                    id="card-number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    value={form.cardNumber}
                    onChange={(e) => setForm((prev) => ({ ...prev, cardNumber: e.target.value }))}
                />
            </Field>
            <div className="grid grid-cols-2 gap-4">
                <Field>
                    <Label htmlFor="card-expiry">Date d’expiration</Label>
                    <Input
                        id="card-expiry"
                        autoComplete="cc-exp"
                        placeholder="MM/AA"
                        value={form.expiry}
                        onChange={(e) => setForm((prev) => ({ ...prev, expiry: e.target.value }))}
                    />
                </Field>
                <Field>
                    <Label htmlFor="card-cvc">Cryptogramme</Label>
                    <Input
                        id="card-cvc"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="123"
                        value={form.cvc}
                        onChange={(e) => setForm((prev) => ({ ...prev, cvc: e.target.value }))}
                    />
                </Field>
            </div>

            <Button type="submit" size="lg" className="h-10 w-full" disabled={isPending || maxAmount <= 0}>
                {isPending ? "Paiement…" : "Recharger"}
            </Button>
        </form>
    );
}
