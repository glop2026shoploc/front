import { test as base, expect } from "@playwright/test";
import { CatalogueTestPage } from "../page-objects/catalogue-test.page";
import {RegisterShopkeeperPage} from "../page-objects/register-shopkeeper.page";
import {RegisterClientPage} from "../page-objects/register-client.page";
import {AdminShopsPage} from "../page-objects/admin-shops.page";
import {ShopDetailsPage} from "../page-objects/shop-details.page";
import { ShopsPage } from "../page-objects/shops.page";
import { MyOrdersPage } from "../page-objects/my-orders.page";
import { OrderDetailsPage } from "../page-objects/order-details.page";

type Fixtures = {
    catalogueTestPage: CatalogueTestPage;
    registerShopkeeperPage: RegisterShopkeeperPage;
    registerClientPage: RegisterClientPage;
    adminShopsPage: AdminShopsPage;
    shopDetailsPage: ShopDetailsPage;
    shopsPage: ShopsPage;
    myOrdersPage: MyOrdersPage;
    orderDetailsPage: OrderDetailsPage;
};

export const test = base.extend<Fixtures>({
    page: async ({ page }, use) => {
        await page.route("https://picsum.photos/**", (route) => route.abort());
        // Pas d'appel réel à l'API d'adresses de l'IGN : un test qui en a besoin simule sa réponse.
        await page.route("https://data.geopf.fr/**", (route) => route.abort());
        await use(page);
    },
    catalogueTestPage: async ({ page }, use) => use(new CatalogueTestPage(page)),
    registerShopkeeperPage: async ({ page }, use) => use(new RegisterShopkeeperPage(page)),
    registerClientPage: async ({ page }, use) => use(new RegisterClientPage(page)),
    adminShopsPage: async ({ page }, use) => use(new AdminShopsPage(page)),
    shopDetailsPage: async ({ page }, use) => use(new ShopDetailsPage(page)),
    shopsPage: async ({ page }, use) => use(new ShopsPage(page)),
    myOrdersPage: async ({ page }, use) => use(new MyOrdersPage(page)),
    orderDetailsPage: async ({ page }, use) => use(new OrderDetailsPage(page)),
});

export { expect };