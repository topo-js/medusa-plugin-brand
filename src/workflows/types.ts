export type CreateBrandInput = {
  title: string;
  handle: string;
  description?: string | null;
  logo_url?: string | null;
  metadata?: Record<string, unknown> | null;
};

export type UpdateBrandInput = Partial<CreateBrandInput> & { id: string };
