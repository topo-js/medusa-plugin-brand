export const defaultAdminBrandFields = [
  "id",
  "title",
  "handle",
  "description",
  "logo_url",
  "metadata",
  "created_at",
  "updated_at",
];

export const adminBrandQueryConfig = {
  retrieve: { defaults: defaultAdminBrandFields, isList: false },
  list: { defaults: defaultAdminBrandFields, isList: true },
};
