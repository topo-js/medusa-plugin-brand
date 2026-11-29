import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { sdk } from "./sdk";
import type {
  Brand,
  BrandInput,
  BrandListResponse,
  BrandProductListResponse,
  BrandResponse,
} from "./types";

// Every brand query key starts with this, so one invalidation refreshes them all.
const BRANDS = "topojs-brands";

export const useBrands = (query: {
  q?: string;
  limit: number;
  offset: number;
  // "title" or "-title" (descending).
  order?: string;
}) =>
  useQuery({
    queryKey: [BRANDS, "list", query],
    queryFn: () =>
      sdk.client.fetch<BrandListResponse>("/admin/brands", {
        query: { ...query, q: query.q || undefined },
      }),
    placeholderData: keepPreviousData,
  });

export const brandDetailQuery = (id: string) => ({
  queryKey: [BRANDS, "detail", id],
  queryFn: () => sdk.client.fetch<BrandResponse>(`/admin/brands/${id}`),
});

export const useBrand = (id: string, initialData?: BrandResponse) =>
  useQuery({ ...brandDetailQuery(id), initialData });

type PageQuery = { q?: string; limit: number; offset: number };

// The brand's products (GET /admin/brands/:id/products).
export const useBrandProducts = (id: string, query: PageQuery) =>
  useQuery({
    queryKey: [BRANDS, "products", id, query],
    queryFn: () =>
      sdk.client.fetch<BrandProductListResponse>(
        `/admin/brands/${id}/products`,
        { query },
      ),
    placeholderData: keepPreviousData,
  });

// Every product, with its current brand, to pick from in "Add products".
export const useProductsWithBrand = (query: PageQuery) =>
  useQuery({
    queryKey: [BRANDS, "all-products", query],
    queryFn: () =>
      sdk.client.fetch<BrandProductListResponse>("/admin/products", {
        query: {
          ...query,
          q: query.q || undefined,
          fields:
            "id,title,handle,status,thumbnail,*collection,*sales_channels,variants.id,brand.id,brand.title",
        },
      }),
    placeholderData: keepPreviousData,
  });

export const useUpdateBrandProducts = (id: string) => {
  const invalidate = useInvalidateBrands();

  return useMutation({
    mutationFn: (body: { add?: string[]; remove?: string[] }) =>
      sdk.client.fetch<BrandResponse>(`/admin/brands/${id}/products`, {
        method: "POST",
        body,
      }),
    onSuccess: invalidate,
  });
};

export const useProductBrand = (productId: string) =>
  useQuery({
    queryKey: [BRANDS, "product", productId],
    queryFn: () =>
      sdk.client.fetch<{ brand: Brand | null }>(
        `/admin/products/${productId}/brand`,
      ),
  });

const useInvalidateBrands = () => {
  const client = useQueryClient();

  return () => client.invalidateQueries({ queryKey: [BRANDS] });
};

export const useCreateBrand = () => {
  const invalidate = useInvalidateBrands();

  return useMutation({
    mutationFn: (body: BrandInput) =>
      sdk.client.fetch<{ brand: Brand }>("/admin/brands", {
        method: "POST",
        body,
      }),
    onSuccess: invalidate,
  });
};

export const useUpdateBrand = (id: string) => {
  const invalidate = useInvalidateBrands();

  return useMutation({
    mutationFn: (body: Partial<BrandInput>) =>
      sdk.client.fetch<{ brand: Brand }>(`/admin/brands/${id}`, {
        method: "POST",
        body,
      }),
    onSuccess: invalidate,
  });
};

export const useDeleteBrand = () => {
  const invalidate = useInvalidateBrands();

  return useMutation({
    mutationFn: (id: string) =>
      sdk.client.fetch(`/admin/brands/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
};

export const useSetProductBrand = (productId: string) => {
  const invalidate = useInvalidateBrands();

  return useMutation({
    mutationFn: (brandId: string | null) =>
      sdk.client.fetch<{ brand: Brand | null }>(
        `/admin/products/${productId}/brand`,
        { method: "POST", body: { brand_id: brandId } },
      ),
    onSuccess: invalidate,
  });
};

export const uploadFile = async (file: File) => {
  const { files } = await sdk.admin.upload.create({ files: [file] });

  return files[0].url;
};
