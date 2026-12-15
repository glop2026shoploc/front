"use client"
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button"
import { Input } from "@/shared/ui/input"
import { adminLoginAction, LoginAdminResponse } from "../model/login-admin-action";
import { useState } from "react";
import { ArrowRightIcon } from "lucide-react";
import { Field } from "@/shared/ui/field";
import { Label } from "@/shared/ui/label";
import { PasswordInput } from "@/shared/ui/password-input";
import { Credentials } from "@/entities/user";

export function LoginAdminForm() {
    const [result, setResult] = useState<LoginAdminResponse | null>(null);
    const [form, setForm] = useState<Credentials>({ email: "", password: "" });
    const [isPending, setIsPending] = useState(false);

    return (
        <form
            onSubmit={async (event) => {
                event.preventDefault();
                setIsPending(true);
                setResult(await adminLoginAction(form));
                setIsPending(false);
            }}
            className="flex flex-col gap-4"
        >
            {result && (
                <Alert variant="destructive">
                    <AlertDescription>{result.message}</AlertDescription>
                </Alert>
            )}
            <Field>
                <Label htmlFor="email">Adresse e-mail</Label>
                <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                    required
                />
            </Field>

            <Field>
                <Label htmlFor="password">Mot de passe</Label>
                <PasswordInput
                    id="password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                    required
                />
            </Field>
            <Button type="submit" size="lg" className="h-10 w-full" disabled={isPending}>
                {isPending ? "Connexion…" : "Se connecter"}
                <ArrowRightIcon aria-hidden />
            </Button>
        </form>
    );
}
