import {
  KeyboundForm,
  RouteFocusModal,
  useRouteModal,
} from "@medusajs/dashboard/components";
import {
  Button,
  Checkbox,
  createDataTableColumnHelper,
  DataTable,
  type DataTablePaginationState,
  type DataTableRowSelectionState,
  Hint,
  toast,
  Tooltip,
  useDataTable,
} from "@medusajs/ui";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useProductTableColumns } from "../hooks/table/use-product-table-columns";
import { useProductsWithBrand, useUpdateBrandProducts } from "../lib/queries";
import type { Brand, BrandProduct } from "../lib/types";

const PAGE_SIZE = 50;

const columnHelper = createDataTableColumnHelper<BrandProduct>();

type Props = {
  brand: Brand;
};

// "Add products" on the brand page, like the category and collection ones:
// every product, the brand's own ones checked and locked.
export const AddBrandProductsForm = ({ brand }: Props) => {
  const { t } = useTranslation();
  const { handleSuccess } = useRouteModal();
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState<DataTableRowSelectionState>({});
  const [pagination, setPagination] = useState<DataTablePaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });

  const { data, isLoading, isError, error } = useProductsWithBrand({
    q: search,
    limit: pagination.pageSize,
    offset: pagination.pageIndex * pagination.pageSize,
  });

  const { mutateAsync, isPending } = useUpdateBrandProducts(brand.id);
  const productColumns = useProductTableColumns();

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : table.getIsAllPageRowsSelected()
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
          />
        ),
        cell: ({ row }) => {
          const inBrand = row.original.brand?.id === brand.id;
          const checkbox = (
            <Checkbox
              checked={inBrand || row.getIsSelected()}
              disabled={inBrand}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              onClick={(e) => e.stopPropagation()}
            />
          );

          return inBrand ? (
            <Tooltip
              content={t("topojsBrand.products.add.disabledTooltip")}
              side="right"
            >
              {checkbox}
            </Tooltip>
          ) : (
            checkbox
          );
        },
      }),
      ...productColumns,
      columnHelper.accessor("brand", {
        header: t("topojsBrand.products.columns.brand"),
        cell: ({ row }) => row.original.brand?.title ?? "-",
      }),
    ],
    [brand.id, productColumns, t],
  );

  const table = useDataTable({
    columns,
    data: data?.products ?? [],
    getRowId: (product) => product.id,
    rowCount: data?.count ?? 0,
    isLoading,
    search: { state: search, onSearchChange: setSearch },
    pagination: { state: pagination, onPaginationChange: setPagination },
    rowSelection: {
      state: selection,
      onRowSelectionChange: setSelection,
      enableRowSelection: (row) => row.original.brand?.id !== brand.id,
    },
  });

  const ids = Object.keys(selection);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!ids.length) {
      handleSuccess();

      return;
    }

    await mutateAsync(
      { add: ids },
      {
        onSuccess: () => {
          toast.success(
            t("topojsBrand.products.add.successToast", { count: ids.length }),
          );
          handleSuccess();
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  if (isError) {
    throw error;
  }

  return (
    <KeyboundForm
      onSubmit={handleSubmit}
      className="flex h-full flex-col overflow-hidden"
    >
      <RouteFocusModal.Header>
        <div className="flex items-center justify-end">
          <Hint>{t("topojsBrand.products.add.movesHint")}</Hint>
        </div>
      </RouteFocusModal.Header>
      <RouteFocusModal.Body className="flex size-full flex-col overflow-hidden">
        <DataTable instance={table}>
          <DataTable.Toolbar className="flex items-center justify-end">
            <DataTable.Search
              placeholder={t("topojsBrand.products.search")}
              autoFocus
            />
          </DataTable.Toolbar>
          <DataTable.Table
            emptyState={{
              empty: { heading: t("topojsBrand.products.noResults") },
              filtered: { heading: t("topojsBrand.products.noResults") },
            }}
          />
          <DataTable.Pagination />
        </DataTable>
      </RouteFocusModal.Body>
      <RouteFocusModal.Footer>
        <div className="flex items-center justify-end gap-x-2">
          <RouteFocusModal.Close asChild>
            <Button size="small" variant="secondary">
              {t("actions.cancel")}
            </Button>
          </RouteFocusModal.Close>
          <Button size="small" type="submit" isLoading={isPending}>
            {t("actions.save")}
          </Button>
        </div>
      </RouteFocusModal.Footer>
    </KeyboundForm>
  );
};
