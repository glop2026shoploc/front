const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,}$/;

export const validationMessages = {
    allFieldsRequired: "Tous les champs sont obligatoires.",
    emailFormat: "Le format de l'e-mail n'est pas valide.",
    passwordStrength:
        "Le mot de passe doit contenir au moins 12 caractères, avec une majuscule, une minuscule, un chiffre et un caractère spécial.",
    consentRequired: "Vous devez accepter l'utilisation de vos données personnelles pour créer un compte.",
};

interface NewAccount {
    email: string;
    password: string;
    dataUsageConsent: boolean;
}

/** Première erreur d'un compte à créer, ou undefined si tout est valide. */
export function accountError({ email, password, dataUsageConsent }: NewAccount): string | undefined {
    if (!emailPattern.test(email)) {
        return validationMessages.emailFormat;
    }
    if (!passwordPattern.test(password)) {
        return validationMessages.passwordStrength;
    }
    if (!dataUsageConsent) {
        return validationMessages.consentRequired;
    }
    return undefined;
}