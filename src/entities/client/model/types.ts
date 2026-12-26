import { Credentials } from "@/entities/user";

export interface ClientRegistration {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    cityId: string;
    dataUsageConsent: boolean;
}

export interface NewClientProfile {
    cityId:string;
}
