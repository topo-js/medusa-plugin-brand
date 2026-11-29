import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { BRAND_MODULE } from "../../modules/brand";
import type BrandModuleService from "../../modules/brand/service";
import type { CreateBrandInput } from "../types";

export const createBrandsStepId = "create-brands";

export const createBrandsStep = createStep(
  createBrandsStepId,
  async (input: CreateBrandInput[], { container }) => {
    const service = container.resolve<BrandModuleService>(BRAND_MODULE);
    const brands = await service.createBrands(input);

    return new StepResponse(
      brands,
      brands.map((brand) => brand.id),
    );
  },
  async (ids, { container }) => {
    if (!ids?.length) {
      return;
    }

    const service = container.resolve<BrandModuleService>(BRAND_MODULE);
    await service.deleteBrands(ids);
  },
);
