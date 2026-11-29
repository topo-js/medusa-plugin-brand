import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { Modules } from "@medusajs/framework/utils";
import type { LinkDefinition } from "@medusajs/framework/types";
import {
  createRemoteLinkStep,
  dismissRemoteLinkStep,
  emitEventStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows";
import ProductBrandLink from "../links/product-brand";
import { BRAND_MODULE } from "../modules/brand";
import { validateBrandStep } from "./steps/validate-brand";

// brand_id null removes the product's brand.
export type SetProductBrandWorkflowInput = {
  product_id: string;
  brand_id: string | null;
};

export const setProductBrandWorkflowId = "set-product-brand";

export const setProductBrandWorkflow = createWorkflow(
  setProductBrandWorkflowId,
  (input: SetProductBrandWorkflowInput) => {
    validateBrandStep(input.brand_id);

    useQueryGraphStep({
      entity: "product",
      fields: ["id"],
      filters: { id: input.product_id },
      options: { throwIfKeyNotFound: true },
    }).config({ name: "get-product" });

    // Read the link row itself: it holds the brand_id even if that brand is gone.
    const { data: existing } = useQueryGraphStep({
      entity: ProductBrandLink.entryPoint,
      fields: ["brand_id"],
      filters: { product_id: input.product_id },
    }).config({ name: "get-product-brand-link" });

    const links = transform({ input, existing }, ({ input, existing }) => {
      const current: string | null = existing[0]?.brand_id ?? null;
      const link = (brandId: string): LinkDefinition => ({
        [Modules.PRODUCT]: { product_id: input.product_id },
        [BRAND_MODULE]: { brand_id: brandId },
      });

      if (current === input.brand_id) {
        return { dismiss: [], create: [] };
      }

      return {
        dismiss: current ? [link(current)] : [],
        create: input.brand_id ? [link(input.brand_id)] : [],
      };
    });

    dismissRemoteLinkStep(links.dismiss);
    createRemoteLinkStep(links.create);

    // Search index and storefront caches re-read the product.
    emitEventStep({
      eventName: "product.updated",
      data: { id: input.product_id },
    });

    return new WorkflowResponse(input);
  },
);
