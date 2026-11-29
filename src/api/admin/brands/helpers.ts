import type { MedusaContainer } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils";

// Reads a brand back with the fields the request asked for (?fields=).
export const refetchBrand = async (
  id: string,
  scope: MedusaContainer,
  fields: string[],
) => {
  const query = scope.resolve(ContainerRegistrationKeys.QUERY);
  const { data } = await query.graph({
    entity: "brand",
    fields,
    filters: { id },
  });

  if (!data[0]) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Brand with id: ${id} was not found`,
    );
  }

  return data[0];
};
