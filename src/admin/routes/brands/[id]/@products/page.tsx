import { RouteFocusModal } from "@medusajs/dashboard/components";
import { useParams } from "react-router-dom";
import { AddBrandProductsForm } from "../../../../components/add-brand-products-form";
import { useBrand } from "../../../../lib/queries";

// /brands/:id/products, opened over the detail page like the category's "Add products".
const BrandProductsPage = () => {
  const { id } = useParams();
  const { data, isError, error } = useBrand(id!);

  if (isError) {
    throw error;
  }

  return (
    <RouteFocusModal>
      {data && <AddBrandProductsForm brand={data.brand} />}
    </RouteFocusModal>
  );
};

export default BrandProductsPage;
