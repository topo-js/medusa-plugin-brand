import { defineMiddlewares } from "@medusajs/framework/http";
import { adminBrandRoutesMiddlewares } from "./admin/brands/middlewares";
import { storeBrandRoutesMiddlewares } from "./store/brands/middlewares";
import { storeProductRoutesMiddlewares } from "./store/products/middlewares";

export default defineMiddlewares({
  routes: [
    ...adminBrandRoutesMiddlewares,
    ...storeBrandRoutesMiddlewares,
    ...storeProductRoutesMiddlewares,
  ],
});
