export type AccountType = "client" | "shopkeeper";

export function parseAccountType(value: string | undefined): AccountType {
    return value === "shopkeeper" ? "shopkeeper" : "client";
}