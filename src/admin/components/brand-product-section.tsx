import { ActionMenu, NoRecords } from "@medusajs/dashboard/components";
import { PencilSquare, PlusMini, Trash } from "@medusajs/icons";
import {
  Container,
  createDataTableColumnHelper,
  createDataTableCommandHelper,
  DataTable,
  type DataTablePaginationState,
  type DataTableRowSelectionState,
  Heading,
  toast,
  useDataTable,
  usePrompt,
} from "@medusajs/ui";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useProductTableColumns } from "../hooks/table/use-product-table-columns";
import { useBrandProducts, useUpdateBrandProducts } from "../lib/queries";
import type { Brand, BrandProduct } from "../lib/types";

const PAGE_SIZE = 10;

const columnHelper = createDataTableColumnHelper<BrandProduct>();

const commandHelper = createDataTableCommandHelper();

type Props = {
  brand: Brand;
};

// The brand's products, like the Products section of a category or collection.
export const BrandProductSection = ({ brand }: Props) => {
  const { t } = useTranslation();
  const prompt = usePrompt();
  const navigate = useNavigate();
  const [selection, setSelection] = useState<DataTableRowSelectionState>({});
  const [pagination, setPagination] = useState<DataTablePaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });

  const { data, isLoading, isError, error } = useBrandProducts(brand.id, {
    limit: pagination.pageSize,
    offset: pagination.pageIndex * pagination.pageSize,
  });

  const { mutateAsync } = useUpdateBrandProducts(brand.id);
  const productColumns = useProductTableColumns();

  const remove = async (ids: string[]) => {
    const ok = await prompt({
      title: t("topojsBrand.products.remove.title"),
      description: t("topojsBrand.products.remove.confirmation", {
        count: ids.length,
      }),
      confirmText: t("actions.remove"),
      cancelText: t("actions.cancel"),
    });

    if (!ok) {
      return;
    }

    await mutateAsync(
      { remove: ids },
      {
        onSuccess: () => {
          toast.success(
            t("topojsBrand.products.remove.successToast", {
              count: ids.length,
            }),
          );
          setSelection({});
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const columns = useMemo(
    () => [
      columnHelper.select(),
      ...productColumns,
      columnHelper.action({
        actions: [
          [
            {
              label: t("actions.edit"),
              icon: <PencilSquare />,
              onClick: ({ row }) =>
                navigate(`/products/${row.original.id}/edit`),
            },
          ],
          [
            {
              label: t("actions.remove"),
              icon: <Trash />,
              onClick: ({ row }) => remove([row.original.id]),
            },
          ],
        ],
      }),
    ],
    [productColumns, navigate, t],
  );

  const commands = [
    commandHelper.command({
      label: t("actions.remove"),
      shortcut: "r",
      action: (rows) => remove(Object.keys(rows)),
    }),
  ];

  const table = useDataTable({
    columns,
    data: data?.products ?? [],
    getRowId: (product) => product.id,
    rowCount: data?.count ?? 0,
    isLoading,
    // @medusajs/ui 4.3 hands over the table row here, not the product its types promise.
    onRowClick: (_, row) =>
      navigate(
        `/products/${(row as unknown as { original: BrandProduct }).original.id}`,
      ),
    pagination: { state: pagination, onPaginationChange: setPagination },
    rowSelection: { state: selection, onRowSelectionChange: setSelection },
    commands,
  });

  if (isError) {
    throw error;
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">{t("topojsBrand.products.heading")}</Heading>
        <ActionMenu
          groups={[
            {
              actions: [
                { label: t("actions.add"), icon: <PlusMini />, to: "products" },
              ],
            },
          ]}
        />
      </div>
      {/* Like the dashboard's tables: no table, just "No records", when it is empty. */}
      {!isLoading && !data?.count ? (
        <NoRecords message={t("topojsBrand.products.empty")} />
      ) : (
        <DataTable instance={table}>
          <DataTable.Table
            emptyState={{
              empty: { heading: t("topojsBrand.products.empty") },
              filtered: { heading: t("topojsBrand.products.noResults") },
            }}
          />
          <DataTable.Pagination />
          <DataTable.CommandBar
            selectedLabel={(count) =>
              t("topojsBrand.products.selected", { count })
            }
          />
        </DataTable>
      )}
    </Container>
  );
};
