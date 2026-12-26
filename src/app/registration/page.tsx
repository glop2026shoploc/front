import type { Metadata } from "next";
import { siteConfig } from "@/shared/config/site";
import { AccountRegistration } from "@/widgets/registration";
import { getSession } from "@/entities/user";

export const metadata: Metadata = {
  title: `Créer un compte - ${siteConfig.name}`,
};

interface RegistrationPageProps {
  searchParams: Promise<{ role?: string}>;
}

export default async function RegistrationPage({ searchParams }: RegistrationPageProps) {
  const { role } = await searchParams;

  return <AccountRegistration role={role === "shopkeeper" ? "shopkeeper" : "client"} connected={!!(await getSession())} />;
}