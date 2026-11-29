import { z } from "@medusajs/framework/zod";
import {
  createFindParams,
  createSelectParams,
} from "@medusajs/medusa/api/utils/validators";

export const GetStoreBrandSchema = createSelectParams();

// /store/brands?handle=acme finds a brand page by its handle.
export const GetStoreBrandsSchema = createFindParams({
  limit: 50,
  offset: 0,
  order: "title",
}).extend({
  q: z.string().optional(),
  id: z.union([z.string(), z.array(z.string())]).optional(),
  handle: z.union([z.string(), z.array(z.string())]).optional(),
});

export type GetStoreBrandsSchemaType = z.infer<typeof GetStoreBrandsSchema>;
