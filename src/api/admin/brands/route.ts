import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { createBrandsWorkflow } from "../../../workflows";
import { refetchBrand } from "./helpers";
import type {
  PostAdminCreateBrandSchemaType,
  GetAdminBrandsSchemaType,
} from "./validators";

export const GET = async (
  req: AuthenticatedMedusaRequest<unknown, GetAdminBrandsSchemaType>,
  res: MedusaResponse,
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const { data: brands, metadata } = await query.graph({
    entity: "brand",
    fields: req.queryConfig.fields,
    filters: req.filterableFields,
    pagination: req.queryConfig.pagination,
  });

  res.json({
    brands,
    count: metadata?.count ?? brands.length,
    offset: metadata?.skip ?? 0,
    limit: metadata?.take ?? brands.length,
  });
};

export const POST = async (
  req: AuthenticatedMedusaRequest<PostAdminCreateBrandSchemaType>,
  res: MedusaResponse,
) => {
  const { additional_data, ...brand } = req.validatedBody;

  const { result } = await createBrandsWorkflow(req.scope).run({
    input: { brands: [brand], additional_data },
  });

  res.status(201).json({
    brand: await refetchBrand(result[0].id, req.scope, req.queryConfig.fields),
  });
};
