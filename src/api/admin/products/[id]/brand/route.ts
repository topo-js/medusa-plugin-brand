import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { setProductBrandWorkflow } from "../../../../../workflows";
import type { PostAdminSetProductBrandSchemaType } from "../../../brands/validators";

const readProductBrand = async (req: AuthenticatedMedusaRequest) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const { data } = await query.graph(
    {
      entity: "product",
      fields: ["id", "brand.*"],
      filters: { id: req.params.id },
    },
    { throwIfKeyNotFound: true },
  );

  return data[0]?.brand ?? null;
};

// The product page widget: GET reads the product's brand, POST sets it
// ({ brand_id: null } removes it).
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse,
) => {
  res.json({ brand: await readProductBrand(req) });
};

export const POST = async (
  req: AuthenticatedMedusaRequest<PostAdminSetProductBrandSchemaType>,
  res: MedusaResponse,
) => {
  await setProductBrandWorkflow(req.scope).run({
    input: { product_id: req.params.id, brand_id: req.validatedBody.brand_id },
  });

  res.json({ brand: await readProductBrand(req) });
};
