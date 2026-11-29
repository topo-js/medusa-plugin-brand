import { defineWidgetConfig } from "@medusajs/admin-sdk";
import type {
  AdminProduct,
  DetailWidgetProps,
} from "@medusajs/framework/types";
import {
  Avatar,
  Button,
  Container,
  Heading,
  Select,
  Text,
  toast,
} from "@medusajs/ui";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useBrands, useProductBrand, useSetProductBrand } from "../lib/queries";

// Select needs a non-empty value for "no brand".
const NONE = "none";

const ProductBrandWidget = ({
  data: product,
}: DetailWidgetProps<AdminProduct>) => {
  const { t } = useTranslation();
  // One Select with every brand: fine up to a few hundred brands.
  const { data: list, isLoading: loadingList } = useBrands({
    limit: 1000,
    offset: 0,
  });

  const { data: current, isLoading: loadingCurrent } = useProductBrand(
    product.id,
  );

  const save = useSetProductBrand(product.id);
  const savedId = current?.brand?.id ?? NONE;
  const [value, setValue] = useState(savedId);

  useEffect(() => setValue(savedId), [savedId]);

  const loading = loadingList || loadingCurrent;
  const brand = list?.brands.find((b) => b.id === value);

  const submit = () =>
    save.mutate(value === NONE ? null : value, {
      onSuccess: () => toast.success(t("topojsBrand.widget.saved")),
      onError: (err) =>
        toast.error(
          t("topojsBrand.toast.saveFailed", { message: err.message }),
        ),
    });

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">{t("topojsBrand.widget.title")}</Heading>
        <Button
          size="small"
          variant="secondary"
          onClick={submit}
          isLoading={save.isPending}
          disabled={loading || value === savedId}
        >
          {t("topojsBrand.widget.save")}
        </Button>
      </div>
      <div className="flex flex-col gap-y-3 px-6 py-4">
        <div className="flex items-center gap-x-3">
          {brand && (
            <Avatar
              variant="squared"
              size="small"
              src={brand.logo_url ?? undefined}
              fallback={brand.title.charAt(0).toUpperCase()}
            />
          )}
          <Select
            size="small"
            value={value}
            disabled={loading}
            onValueChange={setValue}
          >
            <Select.Trigger aria-label={t("topojsBrand.widget.title")}>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value={NONE}>
                {t("topojsBrand.widget.none")}
              </Select.Item>
              {(list?.brands ?? []).map((b) => (
                <Select.Item key={b.id} value={b.id}>
                  {b.title}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
        <Text size="small">
          <Link to="/brands" className="text-ui-fg-interactive hover:underline">
            {t("topojsBrand.widget.manage")}
          </Link>
        </Text>
      </div>
    </Container>
  );
};

export const config = defineWidgetConfig({
  zone: "product.details.side.after",
});

export default ProductBrandWidget;
