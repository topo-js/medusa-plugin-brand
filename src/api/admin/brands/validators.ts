import type { AdditionalData } from "@medusajs/framework/types";
import { z } from "@medusajs/framework/zod";
import {
  createFindParams,
  createSelectParams,
  WithAdditionalData,
} from "@medusajs/medusa/api/utils/validators";

export const GetAdminBrandSchema = createSelectParams();

export const GetAdminBrandsSchema = createFindParams({
  limit: 50,
  offset: 0,
  order: "title",
}).extend({
  q: z.string().optional(),
  id: z.union([z.string(), z.array(z.string())]).optional(),
  handle: z.union([z.string(), z.array(z.string())]).optional(),
});

const handle = z
  .string()
  .trim()
  .max(100)
  .regex(/^[a-z0-9-]*$/, "Use lowercase letters, numbers and hyphens");

export const CreateBrandSchema = z.object({
  title: z.string().trim().min(1).max(200),
  handle: handle.optional(),
  description: z.string().max(20000).nullish(),
  logo_url: z.string().url().max(2000).nullish(),
  metadata: z.record(z.string(), z.unknown()).nullish(),
});

export const UpdateBrandSchema = CreateBrandSchema.partial().extend({
  handle: handle.min(1).optional(),
});

// Accept `additional_data`, like core's POST /admin/products. Projects validate
// it with `additionalDataValidator` in their middlewares and read it in the
// `brandsCreated` / `brandsUpdated` workflow hooks.
export const PostAdminCreateBrandSchema = WithAdditionalData(CreateBrandSchema);

export const PostAdminUpdateBrandSchema = WithAdditionalData(UpdateBrandSchema);

export const PostAdminSetProductBrandSchema = z.object({
  brand_id: z.string().min(1).nullable(),
});

// The brand's products, listed through the product-brand link.
export const GetAdminBrandProductsSchema = createFindParams({
  limit: 10,
  offset: 0,
});

// Same body as POST /admin/collections/:id/products.
export const PostAdminUpdateBrandProductsSchema = z.object({
  add: z.array(z.string()).optional(),
  remove: z.array(z.string()).optional(),
});

export type GetAdminBrandsSchemaType = z.infer<typeof GetAdminBrandsSchema>;

export type PostAdminCreateBrandSchemaType = z.infer<typeof CreateBrandSchema> &
  AdditionalData;

export type PostAdminUpdateBrandSchemaType = z.infer<typeof UpdateBrandSchema> &
  AdditionalData;

export type PostAdminSetProductBrandSchemaType = z.infer<
  typeof PostAdminSetProductBrandSchema
>;

export type GetAdminBrandProductsSchemaType = z.infer<
  typeof GetAdminBrandProductsSchema
>;

export type PostAdminUpdateBrandProductsSchemaType = z.infer<
  typeof PostAdminUpdateBrandProductsSchema
>;
