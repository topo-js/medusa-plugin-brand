import type { LinkDefinition } from "@medusajs/framework/types";
import { Modules } from "@medusajs/framework/utils";
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
  createRemoteLinkStep,
  dismissRemoteLinkStep,
  emitEventStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows";
import ProductBrandLink from "../links/product-brand";
import { BRAND_MODULE } from "../modules/brand";
import { validateBrandStep } from "./steps/validate-brand";

export type BatchLinkProductsToBrandWorkflowInput = {
  // The brand's id.
  id: string;
  // Products to give this brand; a product with another brand moves to this one.
  add?: string[];
  // Products to take out of this brand.
  remove?: string[];
};

export const batchLinkProductsToBrandWorkflowId =
  "batch-link-products-to-brand";

// Same input as core-flows' batchLinkProductsToCollectionWorkflow.
export const batchLinkProductsToBrandWorkflow = createWorkflow(
  batchLinkProductsToBrandWorkflowId,
  (input: BatchLinkProductsToBrandWorkflowInput) => {
    validateBrandStep(input.id);

    const productIds = transform({ input }, ({ input }) => [
      ...(input.add ?? []),
      ...(input.remove ?? []),
    ]);

    useQueryGraphStep({
      entity: "product",
      fields: ["id"],
      filters: { id: productIds },
      options: { throwIfKeyNotFound: true },
    }).config({ name: "get-products" });

    // Read the link rows themselves: they hold the brand_id even if that brand is gone.
    const { data: existing } = useQueryGraphStep({
      entity: ProductBrandLink.entryPoint,
      fields: ["product_id", "brand_id"],
      filters: { product_id: productIds },
    }).config({ name: "get-product-brand-links" });

    const links = transform({ input, existing }, ({ input, existing }) => {
      const link = (productId: string, brandId: string): LinkDefinition => ({
        [Modules.PRODUCT]: { product_id: productId },
        [BRAND_MODULE]: { brand_id: brandId },
      });

      const current = new Map<string, string>(
        existing.map((row) => [row.product_id, row.brand_id]),
      );

      const dismiss: LinkDefinition[] = [];
      const create: LinkDefinition[] = [];

      for (const productId of input.add ?? []) {
        const brandId = current.get(productId);

        if (brandId === input.id) {
          continue;
        }

        if (brandId) {
          dismiss.push(link(productId, brandId));
        }

        create.push(link(productId, input.id));
      }

      for (const productId of input.remove ?? []) {
        if (current.get(productId) === input.id) {
          dismiss.push(link(productId, input.id));
        }
      }

      return { dismiss, create };
    });

    dismissRemoteLinkStep(links.dismiss);
    createRemoteLinkStep(links.create);

    // Search index and storefront caches re-read the products.
    const events = transform({ productIds }, ({ productIds }) =>
      productIds.map((id) => ({ id })),
    );

    emitEventStep({ eventName: "product.updated", data: events });

    return new WorkflowResponse(input);
  },
);
