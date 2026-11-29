import {
  ProductCell,
  ProductHeader,
  ProductStatusCell,
  ProductStatusHeader,
  SalesChannelHeader,
  SalesChannelsCell,
  VariantCell,
  VariantHeader,
} from "@medusajs/dashboard/components";
import { createDataTableColumnHelper } from "@medusajs/ui";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { BrandProduct } from "../../lib/types";

const columnHelper = createDataTableColumnHelper<BrandProduct>();

// The dashboard's product table columns (as on categories and collections),
// built from the cells @medusajs/dashboard exports.
export const useProductTableColumns = () => {
  const { t } = useTranslation();

  return useMemo(
    () => [
      columnHelper.accessor("title", {
        header: () => <ProductHeader />,
        cell: ({ row }) => <ProductCell product={row.original as never} />,
      }),
      columnHelper.accessor("collection", {
        header: t("fields.collection"),
        cell: ({ row }) => row.original.collection?.title ?? "-",
      }),
      columnHelper.accessor("sales_channels", {
        header: () => <SalesChannelHeader />,
        cell: ({ row }) => (
          <SalesChannelsCell
            salesChannels={(row.original.sales_channels ?? []) as never}
          />
        ),
      }),
      columnHelper.accessor("variants", {
        header: () => <VariantHeader />,
        cell: ({ row }) => (
          <VariantCell variants={(row.original.variants ?? []) as never} />
        ),
      }),
      columnHelper.accessor("status", {
        header: () => <ProductStatusHeader />,
        cell: ({ row }) => <ProductStatusCell status={row.original.status} />,
      }),
    ],
    [t],
  );
};
