import { MedusaService } from "@medusajs/framework/utils";
import Brand from "./models/brand";

// Generated CRUD: listBrands, listAndCountBrands, createBrands, updateBrands,
// softDeleteBrands, restoreBrands... Each emits brand.created/updated/deleted.
class BrandModuleService extends MedusaService({ Brand }) {}

export default BrandModuleService;
