import {
  createHook,
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import type { AdditionalData } from "@medusajs/framework/types";
import { toHandle } from "@medusajs/framework/utils";
import { createBrandsStep } from "./steps/create-brands";
import type { CreateBrandInput } from "./types";

export type CreateBrandsWorkflowInput = {
  // handle defaults to the title as a slug.
  brands: (Omit<CreateBrandInput, "handle"> & { handle?: string })[];
} & AdditionalData;

export const createBrandsWorkflowId = "create-brands";

export const createBrandsWorkflow = createWorkflow(
  createBrandsWorkflowId,
  (input: CreateBrandsWorkflowInput) => {
    const brands = transform(input, ({ brands }) =>
      brands.map((brand) => ({
        ...brand,
        handle: toHandle(brand.handle || brand.title),
      })),
    );

    const createdBrands = createBrandsStep(brands);

    const brandsCreated = createHook("brandsCreated", {
      brands: createdBrands,
      additional_data: input.additional_data,
    });

    return new WorkflowResponse(createdBrands, {
      hooks: [brandsCreated],
    });
  },
);
