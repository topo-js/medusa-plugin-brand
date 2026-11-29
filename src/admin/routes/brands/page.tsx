import { defineRouteConfig } from "@medusajs/admin-sdk";
import {
  Avatar,
  Container,
  createDataTableColumnHelper,
  DataTable,
  type DataTablePaginationState,
  type DataTableSortingState,
  Heading,
  Text,
  toast,
  useDataTable,
  usePrompt,
} from "@medusajs/ui";
import { useEffect, useMemo, useState } from "react";
import { GlobeEurope, PencilSquare, Trash } from "@medusajs/icons";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { CreateBrandForm } from "../../components/create-brand-form";
import { useBrands, useDeleteBrand } from "../../lib/queries";
import type { Brand } from "../../lib/types";
import { brandTranslationsPath } from "../../lib/utils";

const PAGE_SIZE = 20;

const columnHelper = createDataTableColumnHelper<Brand>();

const BrandsPage = () => {
  const { t } = useTranslation();
  const prompt = usePrompt();
  const remove = useDeleteBrand();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState<DataTableSortingState | null>(null);
  const [pagination, setPagination] = useState<DataTablePaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });

  const { data, isLoading, error } = useBrands({
    q: search,
    limit: pagination.pageSize,
    offset: pagination.pageIndex * pagination.pageSize,
    order: sorting ? `${sorting.desc ? "-" : ""}${sorting.id}` : undefined,
  });

  useEffect(() => {
    if (error) {
      toast.error(
        t("topojsBrand.toast.loadFailed", { message: error.message }),
      );
    }
  }, [error, t]);

  const columns = useMemo(() => {
    const confirmDelete = async (brand: Brand) => {
      const ok = await prompt({
        title: t("topojsBrand.deletePrompt.title", { title: brand.title }),
        description: t("topojsBrand.deletePrompt.description"),
        confirmText: t("topojsBrand.deletePrompt.confirm"),
        cancelText: t("topojsBrand.deletePrompt.cancel"),
      });

      if (!ok) {
        return;
      }

      remove.mutate(brand.id, {
        onSuccess: () => toast.success(t("topojsBrand.toast.deleted")),
        onError: (err) =>
          toast.error(
            t("topojsBrand.toast.deleteFailed", { message: err.message }),
          ),
      });
    };

    return [
      columnHelper.accessor("logo_url", {
        header: t("topojsBrand.columns.logo"),
        cell: ({ row }) => (
          <Avatar
            variant="squared"
            size="small"
            src={row.original.logo_url ?? undefined}
            fallback={row.original.title.charAt(0).toUpperCase()}
          />
        ),
      }),
      columnHelper.accessor("title", {
        header: t("topojsBrand.columns.title"),
        enableSorting: true,
        sortLabel: t("topojsBrand.columns.title"),
      }),
      columnHelper.accessor("handle", {
        header: t("topojsBrand.columns.handle"),
        enableSorting: true,
        sortLabel: t("topojsBrand.columns.handle"),
        cell: ({ getValue }) => `/${getValue()}`,
      }),
      columnHelper.action({
        actions: [
          [
            {
              label: t("actions.edit"),
              icon: <PencilSquare />,
              onClick: ({ row }) => navigate(`${row.original.id}/edit`),
            },
          ],
          [
            {
              label: t("translations.actions.manage"),
              icon: <GlobeEurope />,
              onClick: ({ row }) =>
                navigate(brandTranslationsPath(row.original.id)),
            },
          ],
          [
            {
              label: t("actions.delete"),
              icon: <Trash />,
              onClick: ({ row }) => confirmDelete(row.original),
            },
          ],
        ],
      }),
    ];
  }, [navigate, prompt, remove, t]);

  const table = useDataTable({
    columns,
    data: data?.brands ?? [],
    getRowId: (brand) => brand.id,
    rowCount: data?.count ?? 0,
    isLoading,
    // @medusajs/ui 4.3 hands over the table row here, not the brand its types promise.
    onRowClick: (_, row) =>
      navigate((row as unknown as { original: Brand }).original.id),
    search: { state: search, onSearchChange: setSearch },
    sorting: { state: sorting, onSortingChange: setSorting },
    pagination: { state: pagination, onPaginationChange: setPagination },
  });

  return (
    <Container className="divide-y p-0">
      {/* Same as Products: the header is a direct child of the Container, so
          divide-y draws the border between it and the table. */}
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h1">{t("topojsBrand.title")}</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            {t("topojsBrand.subtitle")}
          </Text>
        </div>
        <CreateBrandForm />
      </div>
      <DataTable instance={table}>
        <DataTable.Toolbar className="flex items-center justify-end gap-x-2">
          <DataTable.Search placeholder={t("topojsBrand.search")} />
          <DataTable.SortingMenu />
        </DataTable.Toolbar>
        <DataTable.Table
          emptyState={{
            empty: { heading: t("topojsBrand.empty") },
            filtered: { heading: t("topojsBrand.noResults") },
          }}
        />
        <DataTable.Pagination />
      </DataTable>
    </Container>
  );
};

export const config = defineRouteConfig({
  label: "topojsBrand.menu",
  translationNs: "translation",
  // Under Products, next to Collections and Categories.
  nested: "/products",
});

export default BrandsPage;
