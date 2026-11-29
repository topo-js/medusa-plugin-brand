import { defineLink } from "@medusajs/framework/utils";
import ProductModule from "@medusajs/medusa/product";
import BrandModule from "../modules/brand";

// A product has one brand, a brand many products.
// query.graph: product -> "brand.*", brand -> "products.*"
export default defineLink(
  { linkable: ProductModule.linkable.product, isList: true },
  BrandModule.linkable.brand,
  // Prefixed like the brand table, so it never clashes with a project's own link.
  { database: { table: "topojs_product_brand" } },
);
