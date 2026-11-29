import { useParams } from "react-router-dom";
import { MetadataForm } from "../../../../../components/metadata-form";
import { useBrand, useUpdateBrand } from "../../../../../lib/queries";

// /brands/:id/metadata/edit, as Products > Metadata in the dashboard.
const BrandMetadataPage = () => {
  const { id } = useParams();
  const { data, isError, error } = useBrand(id!);
  const { mutateAsync, isPending } = useUpdateBrand(id!);

  if (isError) {
    throw error;
  }

  if (!data) {
    return null;
  }

  return (
    <MetadataForm
      metadata={data.brand.metadata}
      isMutating={isPending}
      onSubmit={(metadata, callbacks) => mutateAsync({ metadata }, callbacks)}
    />
  );
};

export default BrandMetadataPage;
