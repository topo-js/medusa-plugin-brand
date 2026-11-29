import {
  type MiddlewareRoute,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http";
import { adminBrandQueryConfig } from "./query-config";
import {
  GetAdminBrandProductsSchema,
  PostAdminCreateBrandSchema,
  PostAdminUpdateBrandProductsSchema,
  GetAdminBrandSchema,
  GetAdminBrandsSchema,
  PostAdminSetProductBrandSchema,
  PostAdminUpdateBrandSchema,
} from "./validators";

export const adminBrandRoutesMiddlewares: MiddlewareRoute[] = [
  {
    method: ["GET"],
    matcher: "/admin/brands",
    middlewares: [
      validateAndTransformQuery(
        GetAdminBrandsSchema,
        adminBrandQueryConfig.list,
      ),
    ],
  },
  {
    method: ["POST"],
    matcher: "/admin/brands",
    middlewares: [
      validateAndTransformBody(PostAdminCreateBrandSchema),
      validateAndTransformQuery(
        GetAdminBrandSchema,
        adminBrandQueryConfig.retrieve,
      ),
    ],
  },
  {
    method: ["GET"],
    matcher: "/admin/brands/:id",
    middlewares: [
      validateAndTransformQuery(
        GetAdminBrandSchema,
        adminBrandQueryConfig.retrieve,
      ),
    ],
  },
  {
    method: ["POST"],
    matcher: "/admin/brands/:id",
    middlewares: [
      validateAndTransformBody(PostAdminUpdateBrandSchema),
      validateAndTransformQuery(
        GetAdminBrandSchema,
        adminBrandQueryConfig.retrieve,
      ),
    ],
  },
  {
    method: ["GET"],
    matcher: "/admin/brands/:id/products",
    middlewares: [
      validateAndTransformQuery(GetAdminBrandProductsSchema, {
        defaults: [],
        isList: true,
      }),
    ],
  },
  {
    method: ["POST"],
    matcher: "/admin/brands/:id/products",
    middlewares: [
      validateAndTransformBody(PostAdminUpdateBrandProductsSchema),
      validateAndTransformQuery(
        GetAdminBrandSchema,
        adminBrandQueryConfig.retrieve,
      ),
    ],
  },
  {
    method: ["POST"],
    matcher: "/admin/products/:id/brand",
    middlewares: [validateAndTransformBody(PostAdminSetProductBrandSchema)],
  },
];
