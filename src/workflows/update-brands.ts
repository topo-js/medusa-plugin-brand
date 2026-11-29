import {
  createHook,
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import type { AdditionalData } from "@medusajs/framework/types";
import { toHandle } from "@medusajs/framework/utils";
import { updateBrandsStep } from "./steps/update-brands";
import type { UpdateBrandInput } from "./types";

export type UpdateBrandsWorkflowInput = {
  brands: UpdateBrandInput[];
} & AdditionalData;

export const updateBrandsWorkflowId = "update-brands";

export const updateBrandsWorkflow = createWorkflow(
  updateBrandsWorkflowId,
  (input: UpdateBrandsWorkflowInput) => {
    const brands = transform(input, ({ brands }) =>
      brands.map((brand) =>
        brand.handle === undefined
          ? brand
          : { ...brand, handle: toHandle(brand.handle) },
      ),
    );

    const updatedBrands = updateBrandsStep(brands);

    const brandsUpdated = createHook("brandsUpdated", {
      brands: updatedBrands,
      additional_data: input.additional_data,
    });

    return new WorkflowResponse(updatedBrands, {
      hooks: [brandsUpdated],
    });
  },
);
