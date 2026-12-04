export const routes = {
    home: "/",
    signUp: "/registration",
    signIn: "/signin",
    shops: "/commercants",
    shop: (shopId: string) => `/commercants/${encodeURIComponent(shopId)}`,
    terms: "/confidentialite",
    privacyPolicy: "/politique-confidentialite",
    admin: "/admin",
    adminSignIn: "/admin/signin",
    wallet: "/portefeuille",
};