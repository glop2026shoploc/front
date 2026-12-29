import type { Metadata } from "next";
import { siteConfig } from "@/shared/config/site";
import { AccountRegistration } from "@/widgets/registration";
import { getSession } from "@/entities/user";
import {parseAccountType} from "@/shared/config/account-type";

export const metadata: Metadata = {
  title: `Créer un compte - ${siteConfig.name}`,
};

interface RegistrationPageProps {
  searchParams: Promise<{ role?: string}>;
}

export default async function RegistrationPage({ searchParams }: RegistrationPageProps) {
  const { role } = await searchParams;

  return <AccountRegistration role={parseAccountType(role)} isLoggedIn={!!(await getSession())} />;
}