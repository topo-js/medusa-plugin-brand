import { Form, HandleInput } from "@medusajs/dashboard/components";
import { Input, Textarea } from "@medusajs/ui";
import type { UseFormReturn } from "react-hook-form";
import { getI18n, useTranslation } from "react-i18next";
import * as zod from "zod";
import type { Brand, BrandInput } from "../lib/types";
import { LogoInput } from "./logo-input";

// Messages resolve when validation runs, in the admin's current language.
const message = (key: string) => () => getI18n().t(key);

// Shared by CreateBrandForm and EditBrandForm, validated with react-hook-form.
export const schema = zod.object({
  title: zod
    .string()
    .trim()
    .min(1, { error: message("topojsBrand.errors.titleRequired") }),
  handle: zod
    .string()
    .regex(/^[a-z0-9-]*$/, { error: message("topojsBrand.errors.handle") }),
  description: zod.string(),
  logo_url: zod.string().nullable(),
});

export type BrandFormValues = zod.infer<typeof schema>;

export const toFormValues = (brand?: Brand): BrandFormValues => ({
  title: brand?.title ?? "",
  handle: brand?.handle ?? "",
  description: brand?.description ?? "",
  logo_url: brand?.logo_url ?? null,
});

export const toBrandInput = (values: BrandFormValues): BrandInput => ({
  title: values.title.trim(),
  // An empty handle on create: the backend derives it from the title.
  handle: values.handle.trim() || undefined,
  description: values.description.trim() || null,
  logo_url: values.logo_url,
});

type Props = {
  form: UseFormReturn<BrandFormValues>;
};

export const BrandFormFields = ({ form }: Props) => {
  const { t } = useTranslation();
  const title = form.watch("title");

  return (
    <>
      <Form.Field
        control={form.control}
        name="title"
        render={({ field }) => (
          <Form.Item>
            <Form.Label>{t("topojsBrand.fields.title")}</Form.Label>
            <Form.Control>
              <Input {...field} autoFocus />
            </Form.Control>
            <Form.ErrorMessage />
          </Form.Item>
        )}
      />
      <Form.Field
        control={form.control}
        name="handle"
        render={({ field }) => (
          <Form.Item>
            <Form.Label optional tooltip={t("topojsBrand.fields.handleHint")}>
              {t("topojsBrand.fields.handle")}
            </Form.Label>
            <Form.Control>
              <HandleInput
                {...field}
                onChange={(e) => field.onChange(e.target.value.toLowerCase())}
              />
            </Form.Control>
            <Form.ErrorMessage />
          </Form.Item>
        )}
      />
      <Form.Field
        control={form.control}
        name="logo_url"
        render={({ field }) => (
          <Form.Item>
            <Form.Label optional>{t("topojsBrand.fields.logo")}</Form.Label>
            <LogoInput
              value={field.value}
              fallback={title.trim().charAt(0).toUpperCase() || "?"}
              onChange={field.onChange}
            />
          </Form.Item>
        )}
      />
      <Form.Field
        control={form.control}
        name="description"
        render={({ field }) => (
          <Form.Item>
            <Form.Label optional>
              {t("topojsBrand.fields.description")}
            </Form.Label>
            <Form.Control>
              <Textarea {...field} rows={6} />
            </Form.Control>
            <Form.Hint>{t("topojsBrand.fields.descriptionHint")}</Form.Hint>
            <Form.ErrorMessage />
          </Form.Item>
        )}
      />
    </>
  );
};
