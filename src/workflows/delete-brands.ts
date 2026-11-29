import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import { removeRemoteLinkStep } from "@medusajs/medusa/core-flows";
import { BRAND_MODULE } from "../modules/brand";
import { deleteBrandsStep } from "./steps/delete-brands";

export type DeleteBrandsWorkflowInput = { ids: string[] };

export const deleteBrandsWorkflowId = "delete-brands";

// Deletes the brands and their links to products (the products stay).
export const deleteBrandsWorkflow = createWorkflow(
  deleteBrandsWorkflowId,
  (input: DeleteBrandsWorkflowInput) => {
    const ids = deleteBrandsStep(input.ids);

    removeRemoteLinkStep(
      transform(input, ({ ids }): Record<string, Record<string, string[]>> => ({
        [BRAND_MODULE]: { brand_id: ids },
      })),
    );

    return new WorkflowResponse(ids);
  },
);
