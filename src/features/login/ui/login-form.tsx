"use client";

import { useState } from "react";
import { ArrowRightIcon } from "lucide-react";
import type { Credentials, Role } from "@/entities/user";
import type { ActionResult } from "@/shared/lib/action-result";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { FormError } from "@/shared/ui/form-error";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { PasswordInput } from "@/shared/ui/password-input";
import { loginAction } from "../model/login-action";

const emptyCredentials: Credentials = { email: "", password: "" };

interface LoginFormProps {
    role: Role;
    submitLabel: string;
}

export function LoginForm({ role, submitLabel }: LoginFormProps) {
    const [credentials, setCredentials] = useState<Credentials>(emptyCredentials);
    const [result, setResult] = useState<ActionResult | null>(null);
    const [isPending, setIsPending] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsPending(true);
        const outcome = await loginAction(role, credentials);
        setIsPending(false);
        setResult(outcome);
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <p className="text-xs text-muted-foreground">Tous les champs sont obligatoires.</p>

            <FormError result={result} />

            <Field>
                <Label htmlFor="email">Adresse e-mail</Label>
                <Input
                    id="email"
                    type="email"
                    placeholder="vous@exemple.fr"
                    autoComplete="email"
                    value={credentials.email}
                    onChange={(e) => setCredentials((prev) => ({ ...prev, email: e.target.value }))}
                    required
                />
            </Field>

            <Field>
                <Label htmlFor="password">Mot de passe</Label>
                <PasswordInput
                    id="password"
                    placeholder="Entrez votre mot de passe"
                    autoComplete="current-password"
                    value={credentials.password}
                    onChange={(e) => setCredentials((prev) => ({ ...prev, password: e.target.value }))}
                    required
                />
            </Field>

            <Button type="submit" size="lg" className="h-10 w-full" disabled={isPending}>
                {isPending ? "Connexion…" : submitLabel}
                <ArrowRightIcon aria-hidden />
            </Button>
        </form>
    );
}