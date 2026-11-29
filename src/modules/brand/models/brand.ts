import { model } from "@medusajs/framework/utils";

// `description` is translatable: Settings > Translations in the admin, and the store
// routes return it in the request locale (?locale= or the x-medusa-locale header).
// Table prefixed with "topojs_" so it never clashes with a project's own "brand" table;
// the entity stays "brand" (product.brand, Translations, query.graph).
const Brand = model.define(
  { name: "brand", tableName: "topojs_brand" },
  {
    id: model.id({ prefix: "brand" }).primaryKey(),
    title: model.text().searchable(),
    handle: model.text().unique(),
    description: model.text().translatable().nullable(),
    logo_url: model.text().nullable(),
    metadata: model.json().nullable(),
  },
);

export default Brand;
