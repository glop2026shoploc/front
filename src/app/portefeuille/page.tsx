import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionClaims } from "@/entities/user";
import { getWallet, MAX_WALLET_BALANCE } from "@/entities/wallet";
import { RechargeWalletForm } from "@/features/recharge-wallet";
import { routes } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";

export const metadata: Metadata = {
    title: `Mon portefeuille - ${siteConfig.name}`,
};

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export default async function WalletPage() {
    const session = await getSessionClaims();
    if (!session) {
        redirect(routes.signIn);
    }

    if (session.role !== "CLIENT") {
        return (
            <Layout>
                <Alert>
                    <AlertTitle>Page réservée aux clients</AlertTitle>
                    <AlertDescription>Le portefeuille n’existe que pour les comptes client.</AlertDescription>
                </Alert>
            </Layout>
        );
    }

    let balance: number;
    try {
        balance = (await getWallet()).balance;
    } catch {
        return (
            <Layout>
                <Alert variant="destructive">
                    <AlertDescription>Impossible de charger votre portefeuille pour le moment.</AlertDescription>
                </Alert>
            </Layout>
        );
    }

    return (
        <Layout>
            <Card>
                <CardHeader>
                    <CardDescription>Solde actuel</CardDescription>
                    <CardTitle className="text-3xl" data-testid="wallet-balance">
                        {euros.format(balance)}
                    </CardTitle>
                </CardHeader>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Recharger par carte bancaire</CardTitle>
                </CardHeader>
                <CardContent>
                    <RechargeWalletForm balance={balance} maxBalance={MAX_WALLET_BALANCE} />
                </CardContent>
            </Card>
        </Layout>
    );
}

function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-10">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold">Mon portefeuille</h1>
                <p className="text-sm text-muted-foreground">
                    Rechargez votre portefeuille pour payer vos achats chez les commerçants partenaires.
                </p>
            </div>
            {children}
        </div>
    );
}
