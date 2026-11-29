import { zodResolver } from "@hookform/resolvers/zod";
import {
  KeyboundForm,
  RouteDrawer,
  useRouteModal,
} from "@medusajs/dashboard/components";
import { Button, toast } from "@medusajs/ui";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useUpdateBrand } from "../lib/queries";
import type { Brand } from "../lib/types";
import {
  BrandFormFields,
  type BrandFormValues,
  schema,
  toBrandInput,
  toFormValues,
} from "./brand-form-fields";

type Props = {
  brand: Brand;
};

// Edit forms open in a drawer, as in the Medusa admin forms guide; this one is a
// RouteDrawer (route /brands/:id/edit) like the dashboard's own edit forms.
export const EditBrandForm = ({ brand }: Props) => {
  const { t } = useTranslation();
  const { handleSuccess } = useRouteModal();
  const { mutateAsync, isPending } = useUpdateBrand(brand.id);

  const form = useForm<BrandFormValues>({
    defaultValues: toFormValues(brand),
    resolver: zodResolver(schema),
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    await mutateAsync(toBrandInput(values), {
      onSuccess: () => {
        toast.success(t("topojsBrand.toast.saved"));
        handleSuccess();
      },
      onError: (err) =>
        toast.error(
          t("topojsBrand.toast.saveFailed", { message: err.message }),
        ),
    });
  });

  return (
    <RouteDrawer.Form form={form}>
      <KeyboundForm
        onSubmit={handleSubmit}
        className="flex flex-1 flex-col overflow-hidden"
      >
        <RouteDrawer.Body className="flex max-w-full flex-1 flex-col gap-y-8 overflow-y-auto">
          <BrandFormFields form={form} />
        </RouteDrawer.Body>
        <RouteDrawer.Footer>
          <div className="flex items-center justify-end gap-x-2">
            <RouteDrawer.Close asChild>
              <Button size="small" variant="secondary">
                {t("topojsBrand.actions.cancel")}
              </Button>
            </RouteDrawer.Close>
            <Button size="small" type="submit" isLoading={isPending}>
              {t("topojsBrand.actions.save")}
            </Button>
          </div>
        </RouteDrawer.Footer>
      </KeyboundForm>
    </RouteDrawer.Form>
  );
};
