import { test as base, expect } from "@playwright/test";
import { CatalogueTestPage } from "../page-objects/catalogue-test.page";
import { RegisterShopkeeperPage } from "../page-objects/register-shopkeeper.page";
import { RegisterClientPage } from "../page-objects/register-client.page";
import { CommercantsPage } from "../page-objects/commercants.page";
import { AdminShopsPage } from "../page-objects/admin-shops.page";
import { ShopDetailsPage } from "../page-objects/shop-details.page";
import { ShopsPage } from "../page-objects/shops.page";
import { WalletPage } from "../page-objects/wallet.page";
import { MyOrdersPage } from "../page-objects/my-orders.page";
import { CartPage } from "../page-objects/cart.page";
import { ProfilePage } from "../page-objects/profile.page";
import { OrderDetailsPage } from "../page-objects/order-details.page";

type Fixtures = {
    catalogueTestPage: CatalogueTestPage;
    registerShopkeeperPage: RegisterShopkeeperPage;
    registerClientPage: RegisterClientPage;
    commercantsPage: CommercantsPage;
    adminShopsPage: AdminShopsPage;
    shopDetailsPage: ShopDetailsPage;
    shopsPage: ShopsPage;
    walletPage: WalletPage;
    myOrdersPage: MyOrdersPage;
    cartPage: CartPage;
    orderDetailsPage: OrderDetailsPage;
    profilePage: ProfilePage;
};

export const test = base.extend<Fixtures>({
    page: async ({ page }, use) => {
        await page.route("https://picsum.photos/**", (route) => route.abort());
        // Évite d'appeler le vrai service d'adresses pendant les tests E2E.
        await page.route("https://data.geopf.fr/**", (route) => route.abort());
        await use(page);
    },
    catalogueTestPage: async ({ page }, use) => use(new CatalogueTestPage(page)),
    registerShopkeeperPage: async ({ page }, use) => use(new RegisterShopkeeperPage(page)),
    registerClientPage: async ({ page }, use) => use(new RegisterClientPage(page)),
    commercantsPage: async ({ page }, use) => use(new CommercantsPage(page)),
    adminShopsPage: async ({ page }, use) => use(new AdminShopsPage(page)),
    shopDetailsPage: async ({ page }, use) => use(new ShopDetailsPage(page)),
    shopsPage: async ({ page }, use) => use(new ShopsPage(page)),
    walletPage: async ({ page }, use) => use(new WalletPage(page)),
    myOrdersPage: async ({ page }, use) => use(new MyOrdersPage(page)),
    cartPage: async ({ page }, use) => use(new CartPage(page)),
    orderDetailsPage: async ({ page }, use) => use(new OrderDetailsPage(page)),
    profilePage: async ({ page }, use) => use(new ProfilePage(page)),
});

export { expect };
