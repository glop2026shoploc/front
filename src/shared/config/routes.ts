export const routes = {
    home: "/",
    signUp: "/registration",
    signIn: "/signin",
    shops: "/commercants",
    profile: "/profile",
    shop: (shopId: string) => `/commercants/${encodeURIComponent(shopId)}`,
    cart: "/panier",
    terms: "/confidentialite",
    privacyPolicy: "/politique-confidentialite",
    admin: "/admin",
    adminSignIn: "/admin/signin",
    adminProductPhotos: (shopId?: string) =>
        shopId ? `/admin/photos-produits?shopId=${encodeURIComponent(shopId)}` : "/admin/photos-produits",
};