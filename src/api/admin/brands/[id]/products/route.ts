import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import ProductBrandLink from "../../../../../links/product-brand";
import { batchLinkProductsToBrandWorkflow } from "../../../../../workflows";
import { refetchBrand } from "../../helpers";
import type {
  GetAdminBrandProductsSchemaType,
  PostAdminUpdateBrandProductsSchemaType,
} from "../../validators";

// The fields the brand page's product table shows, like the dashboard's product tables.
const productFields = [
  "id",
  "title",
  "handle",
  "status",
  "thumbnail",
  "collection.id",
  "collection.title",
  "sales_channels.id",
  "sales_channels.name",
  "variants.id",
];

// GET /admin/brands/:id/products: the brand's products, paginated.
export const GET = async (
  req: AuthenticatedMedusaRequest<unknown, GetAdminBrandProductsSchemaType>,
  res: MedusaResponse,
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const { skip = 0, take = 10 } = req.queryConfig.pagination;

  const { data, metadata } = await query.graph({
    entity: ProductBrandLink.entryPoint,
    fields: productFields.map((field) => `product.${field}`),
    filters: { brand_id: req.params.id },
    pagination: { skip, take, order: { created_at: "DESC" } },
  });

  res.json({
    products: data.map((link) => link.product).filter(Boolean),
    count: metadata?.count ?? 0,
    offset: skip,
    limit: take,
  });
};

// POST /admin/brands/:id/products { add, remove }, as /admin/collections/:id/products.
export const POST = async (
  req: AuthenticatedMedusaRequest<PostAdminUpdateBrandProductsSchemaType>,
  res: MedusaResponse,
) => {
  const { add = [], remove = [] } = req.validatedBody;

  await batchLinkProductsToBrandWorkflow(req.scope).run({
    input: { id: req.params.id, add, remove },
  });

  const brand = await refetchBrand(
    req.params.id,
    req.scope,
    req.queryConfig.fields,
  );

  res.json({ brand });
};
