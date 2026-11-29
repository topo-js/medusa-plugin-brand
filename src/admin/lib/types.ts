export type Brand = {
  id: string;
  title: string;
  handle: string;
  description: string | null;
  logo_url: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
};

export type BrandInput = {
  title: string;
  handle?: string;
  description: string | null;
  logo_url: string | null;
  metadata?: Record<string, unknown> | null;
};

export type BrandResponse = { brand: Brand };

export type BrandListResponse = {
  brands: Brand[];
  count: number;
  offset: number;
  limit: number;
};

// The product fields the brand's product tables show.
export type BrandProduct = {
  id: string;
  title: string;
  handle: string;
  status: "draft" | "proposed" | "published" | "rejected";
  thumbnail: string | null;
  collection?: { id: string; title: string } | null;
  sales_channels?: { id: string; name: string }[] | null;
  variants?: { id: string }[] | null;
  brand?: { id: string; title: string } | null;
};

export type BrandProductListResponse = {
  products: BrandProduct[];
  count: number;
  offset: number;
  limit: number;
};
