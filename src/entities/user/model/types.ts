export interface Credentials { email: string; password: string; }
export interface Inscription extends Credentials { firstName: string; lastName: string; }
export interface TokenResponse { type: string; token: string; }
export type Role = "CLIENT" | "MERCHANT" | "ADMIN";
export interface UserProfile {
    userImageUrl: string | null;
    email: string;
    firstName: string;
    lastName: string;
    userId: string;
    roles: Role[];
    clientInfo: ClientInfo | null;
    merchantInfo: MerchantInfo | null;
    adminInfo: AdminInfo | null;
}
export interface ClientInfo{
    cityId: string;
    cityName: string;
}
export interface AdminInfo{
    cityId: string;
    cityName: string;
}
/** Adresse du commerce telle que renvoyée dans le profil (pas d'import de l'entité shop : même couche). */
export interface MerchantShopAddress {
    road: string;
    number: string | null;
    city: string | null;
}
export interface MerchantInfo{
    shopId: string;
    employeeRole: string;
    addressPayload: MerchantShopAddress;
}
