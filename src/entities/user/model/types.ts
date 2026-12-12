import { ShopAddress } from "@/entities/shop";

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

export interface ClientWallet{
    money: number;
    points: number;
}


export interface AdminInfo{
    cityId: string;
    cityName: string;
}
export interface MerchantInfo{
    shopId: string;
    employeeRole: string;
    addressPayload: ShopAddress;
}