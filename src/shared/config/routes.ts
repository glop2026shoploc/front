export const routes = {
    home: "/",
    signUp: "/registration",
    signIn: "/signin",
    shops: "/commercants",
    shop: (shopId: string) => `/commercants/${encodeURIComponent(shopId)}`,
    cart: "/panier",
    profile: "/profile",
    terms: "/confidentialite",
    privacyPolicy: "/politique-confidentialite",
    admin: "/admin",
    adminSignIn: "/admin/signin",
    wallet: "/portefeuille",
    myOrders: "/my-orders",
    myOrder: (orderId: string) => `/my-orders/${encodeURIComponent(orderId)}`,
    adminProductPhotos: (shopId?: string) =>
        shopId ? `/admin/photos-produits?shopId=${encodeURIComponent(shopId)}` : "/admin/photos-produits",
    myOrdersAfterPayment: (earnedPoints: number) => `/my-orders?paiement=ok&points=${encodeURIComponent(earnedPoints)}`,
};