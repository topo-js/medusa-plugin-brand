import {
  allowFields,
  type MiddlewareRoute,
  validateAndTransformQuery,
} from "@medusajs/framework/http";
import { storeBrandQueryConfig } from "./query-config";
import { GetStoreBrandSchema, GetStoreBrandsSchema } from "./validators";

export const storeBrandRoutesMiddlewares: MiddlewareRoute[] = [
  {
    method: ["GET"],
    matcher: "/store/brands",
    middlewares: [
      validateAndTransformQuery(
        GetStoreBrandsSchema,
        storeBrandQueryConfig.list,
      ),
    ],
  },
  {
    method: ["GET"],
    matcher: "/store/brands/:id",
    middlewares: [
      validateAndTransformQuery(
        GetStoreBrandSchema,
        storeBrandQueryConfig.retrieve,
      ),
    ],
  },
  {
    // Product pages and cards can ask for ?fields=+brand.title,+brand.handle...
    matcher: "/store/products*",
    middlewares: [
      allowFields(
        "brand.id",
        "brand.title",
        "brand.handle",
        "brand.description",
        "brand.logo_url",
      ),
    ],
  },
];
