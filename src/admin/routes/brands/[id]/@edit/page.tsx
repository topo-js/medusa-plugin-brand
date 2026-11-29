import { RouteDrawer } from "@medusajs/dashboard/components";
import { Heading } from "@medusajs/ui";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { EditBrandForm } from "../../../../components/edit-brand-form";
import { useBrand } from "../../../../lib/queries";

// /brands/:id/edit, opened over the detail page like the dashboard's edit drawers.
const BrandEditPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const { data, isError, error } = useBrand(id!);

  if (isError) {
    throw error;
  }

  return (
    <RouteDrawer>
      <RouteDrawer.Header>
        <RouteDrawer.Title asChild>
          <Heading>{t("topojsBrand.edit")}</Heading>
        </RouteDrawer.Title>
      </RouteDrawer.Header>
      {data && <EditBrandForm brand={data.brand} />}
    </RouteDrawer>
  );
};

export default BrandEditPage;
