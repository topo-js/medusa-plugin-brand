import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { BRAND_MODULE } from "../../modules/brand";
import type BrandModuleService from "../../modules/brand/service";

export const validateBrandStepId = "validate-brand";

// Throws NOT_FOUND when the brand doesn't exist. null (no brand) is always valid.
export const validateBrandStep = createStep(
  validateBrandStepId,
  async (id: string | null, { container }) => {
    if (id) {
      const service = container.resolve<BrandModuleService>(BRAND_MODULE);
      await service.retrieveBrand(id);
    }

    return new StepResponse(undefined);
  },
);
