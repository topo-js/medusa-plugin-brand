import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
  MiddlewareRoute,
} from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import ProductBrandLink from "../../../links/product-brand";

const toArray = (value: unknown) =>
  (Array.isArray(value) ? value : [value]).filter(
    (item): item is string => typeof item === "string" && item.length > 0,
  );

// GET /store/products?brand_id=...: Medusa's product validator rejects unknown
// query fields, so this runs before it and turns brand_id into the product ids of
// those brands (?id=...), which the core route already filters by. It combines
// with every other filter, sorting and pagination of the core route.
export const filterProductsByBrand = async (
  req: MedusaRequest,
  _res: MedusaResponse,
  next: MedusaNextFunction,
) => {
  const { brand_id: brandId, ...rest } = req.query as Record<string, unknown>;

  if (
    brandId === undefined ||
    req.path.replace(/\/$/, "") !== "/store/products"
  ) {
    return next();
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const { data: links } = await query.graph({
    entity: ProductBrandLink.entryPoint,
    fields: ["product_id"],
    filters: { brand_id: toArray(brandId) },
  });

  let ids = links.map((link) => link.product_id as string);

  // ?id=... and ?brand_id=... together: products that match both.
  if (rest.id !== undefined) {
    const requested = new Set(toArray(rest.id));

    ids = ids.filter((id) => requested.has(id));
  }

  // No product of those brands: an id that never exists, so the list comes back empty.
  const filtered = { ...rest, id: ids.length ? ids : ["prod_none"] };

  // Express 5 computes req.query from the URL; replace it for the next middlewares.
  Object.defineProperty(req, "query", {
    value: filtered,
    writable: true,
    configurable: true,
  });

  return next();
};

export const storeProductRoutesMiddlewares: MiddlewareRoute[] = [
  {
    // A wildcard matcher: Medusa sorts wildcards before static paths, so this runs
    // ahead of the core /store/products validator. The handler checks the path.
    method: ["GET"],
    matcher: "/store/products*",
    middlewares: [filterProductsByBrand],
  },
];
