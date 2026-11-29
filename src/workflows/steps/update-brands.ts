import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { MedusaError } from "@medusajs/framework/utils";
import { BRAND_MODULE } from "../../modules/brand";
import type BrandModuleService from "../../modules/brand/service";
import type { UpdateBrandInput } from "../types";

export const updateBrandsStepId = "update-brands";

export const updateBrandsStep = createStep(
  updateBrandsStepId,
  async (input: UpdateBrandInput[], { container }) => {
    const service = container.resolve<BrandModuleService>(BRAND_MODULE);
    const ids = input.map((brand) => brand.id);
    const previous = await service.listBrands({ id: ids });
    const missing = ids.filter((id) => !previous.some((b) => b.id === id));

    if (missing.length) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Brand with id: ${missing.join(", ")} was not found`,
      );
    }

    const brands = await service.updateBrands(input);

    return new StepResponse(brands, previous);
  },
  async (previous, { container }) => {
    if (!previous?.length) {
      return;
    }

    const service = container.resolve<BrandModuleService>(BRAND_MODULE);
    await service.updateBrands(
      previous.map(
        ({ id, title, handle, description, logo_url, metadata }) => ({
          id,
          title,
          handle,
          description,
          logo_url,
          metadata,
        }),
      ),
    );
  },
);
