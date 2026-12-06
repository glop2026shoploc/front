export const routes = {
    home: "/",
    signUp: "/registration",
    signIn: "/signin",
    shops: "/commercants",
    profile: "/profile",
    shop: (shopId: string) => `/commercants/${encodeURIComponent(shopId)}`,
    terms: "/confidentialite",
    privacyPolicy: "/politique-confidentialite",
    admin: "/admin",
    adminSignIn: "/admin/signin",
};