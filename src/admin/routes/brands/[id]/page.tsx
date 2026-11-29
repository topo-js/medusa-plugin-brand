import {
  JsonViewSection,
  LayoutComposer,
} from "@medusajs/dashboard/components";
import {
  type LoaderFunctionArgs,
  type UIMatch,
  useLoaderData,
  useParams,
} from "react-router-dom";
import { BrandGeneralSection } from "../../../components/brand-general-section";
import { BrandProductSection } from "../../../components/brand-product-section";
import { MetadataSection } from "../../../components/metadata-section";
import { brandDetailQuery, useBrand } from "../../../lib/queries";
import type { BrandResponse } from "../../../lib/types";

// Same layout as the dashboard's detail pages (product type, product tag...).
const BrandDetailPage = () => {
  const { id } = useParams();
  const initialData = useLoaderData() as BrandResponse | undefined;
  const { data, isError, error } = useBrand(id!, initialData);

  if (isError) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const { brand } = data;

  return (
    <LayoutComposer
      widgetsZonePrefix="brand.details"
      preferredLayoutId="core:single-column"
      data={brand}
      sections={{
        main: (
          <>
            <LayoutComposer.Entry id="BrandGeneralSection">
              <BrandGeneralSection brand={brand} />
            </LayoutComposer.Entry>
            <LayoutComposer.Entry id="BrandProductSection">
              <BrandProductSection brand={brand} />
            </LayoutComposer.Entry>
            <LayoutComposer.Entry id="MetadataSection">
              <MetadataSection metadata={brand.metadata} />
            </LayoutComposer.Entry>
            <LayoutComposer.Entry id="JsonViewSection">
              <JsonViewSection data={brand} />
            </LayoutComposer.Entry>
          </>
        ),
      }}
    />
  );
};

export const loader = async ({ params }: LoaderFunctionArgs) =>
  brandDetailQuery(params.id!).queryFn();

export const handle = {
  breadcrumb: (match: UIMatch<BrandResponse>) =>
    match.data?.brand.title ?? match.params.id,
};

export default BrandDetailPage;
