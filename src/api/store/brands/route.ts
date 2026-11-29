import type {
  MedusaResponse,
  MedusaStoreRequest,
} from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import type { GetStoreBrandsSchemaType } from "./validators";

// Translatable fields (description) come in the request locale: ?locale=es-ES
// or the x-medusa-locale header.
export const GET = async (
  req: MedusaStoreRequest<unknown, GetStoreBrandsSchemaType>,
  res: MedusaResponse,
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const { data: brands, metadata } = await query.graph(
    {
      entity: "brand",
      fields: req.queryConfig.fields,
      filters: req.filterableFields,
      pagination: req.queryConfig.pagination,
    },
    { locale: req.locale },
  );

  res.json({
    brands,
    count: metadata?.count ?? brands.length,
    offset: metadata?.skip ?? 0,
    limit: metadata?.take ?? brands.length,
  });
};
