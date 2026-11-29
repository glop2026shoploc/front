import type { Metadata } from "next";
import { siteConfig } from "@/shared/config/site";
import { LoginAdminForm } from "@/features/login-admin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";

export const metadata: Metadata = {
    title: `Connexion administrateur - ${siteConfig.name}`,
};

export default function AdminSignInPage() {
    return (
        <div className="mx-auto w-full max-w-xl px-4 py-10">
            <Card className="[--card-spacing:--spacing(6)]">
                <CardHeader>
                    <CardDescription className="text-[11px] font-semibold tracking-widest uppercase">
                        Espace administrateur
                    </CardDescription>
                    <CardTitle className="text-2xl">
                        <h1>Connexion</h1>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <LoginAdminForm />
                </CardContent>
            </Card>
        </div>
    );
}
