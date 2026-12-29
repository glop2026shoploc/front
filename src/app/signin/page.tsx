import { siteConfig } from "@/shared/config/site";
import { Metadata } from "next";
import {AccountLogin} from "@/widgets/login";
import {parseAccountType} from "@/shared/config/account-type";
export const metadata: Metadata = {
  title: `Se connecter - ${siteConfig.name}`,
};

interface LoginPageProps {
  searchParams: Promise<{ role?: string }>;
}

export default async function SignInPage({ searchParams }: LoginPageProps) {
    const { role } = await searchParams;
    return (
        <>
            <AccountLogin role={parseAccountType(role)}/>
        </>
    );
}

