import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import {
  deleteBrandsWorkflow,
  updateBrandsWorkflow,
} from "../../../../workflows";
import { refetchBrand } from "../helpers";
import type { PostAdminUpdateBrandSchemaType } from "../validators";

export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse,
) => {
  const brand = await refetchBrand(
    req.params.id,
    req.scope,
    req.queryConfig.fields,
  );

  res.json({ brand });
};

export const POST = async (
  req: AuthenticatedMedusaRequest<PostAdminUpdateBrandSchemaType>,
  res: MedusaResponse,
) => {
  const { additional_data, ...update } = req.validatedBody;

  await updateBrandsWorkflow(req.scope).run({
    input: { brands: [{ id: req.params.id, ...update }], additional_data },
  });

  const brand = await refetchBrand(
    req.params.id,
    req.scope,
    req.queryConfig.fields,
  );

  res.json({ brand });
};

export const DELETE = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse,
) => {
  await deleteBrandsWorkflow(req.scope).run({
    input: { ids: [req.params.id] },
  });

  res.json({ id: req.params.id, object: "brand", deleted: true });
};
