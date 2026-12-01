import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionClaims } from "@/entities/user";
import { routes } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site";
import { Profile } from "@/widgets/profile";

export const metadata: Metadata = {
    title: `Mon profil - ${siteConfig.name}`,
};

export const dynamic = "force-dynamic";

function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold">Mon profil</h1>
                <p className="text-sm text-muted-foreground">
                    Profil utilisateur.
                </p>
            </div>
            {children}
        </div>
    );
}

export default async function ProfilePage() {
    if (!(await getSessionClaims())) redirect(routes.signIn);

    return (
        <Layout>
            <Profile />
        </Layout>
    );
}
