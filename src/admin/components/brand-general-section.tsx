import {
  type ActionGroup,
  ActionMenu,
  SectionRow,
} from "@medusajs/dashboard/components";
import { GlobeEurope, PencilSquare, Trash } from "@medusajs/icons";
import { Avatar, Container, Heading, toast, usePrompt } from "@medusajs/ui";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useDeleteBrand } from "../lib/queries";
import type { Brand } from "../lib/types";
import { brandTranslationsPath } from "../lib/utils";

type Props = {
  brand: Brand;
};

// Header and fields of the brand detail page, like the dashboard's *GeneralSection.
export const BrandGeneralSection = ({ brand }: Props) => {
  const { t } = useTranslation();
  const prompt = usePrompt();
  const navigate = useNavigate();
  const { mutateAsync } = useDeleteBrand();

  const handleDelete = async () => {
    const ok = await prompt({
      title: t("topojsBrand.deletePrompt.title", { title: brand.title }),
      description: t("topojsBrand.deletePrompt.description"),
      confirmText: t("topojsBrand.deletePrompt.confirm"),
      cancelText: t("topojsBrand.deletePrompt.cancel"),
    });

    if (!ok) {
      return;
    }

    await mutateAsync(brand.id, {
      onSuccess: () => {
        toast.success(t("topojsBrand.toast.deleted"));
        navigate("/brands", { replace: true });
      },
      onError: (err) =>
        toast.error(
          t("topojsBrand.toast.deleteFailed", { message: err.message }),
        ),
    });
  };

  const groups: ActionGroup[] = [
    {
      actions: [
        { label: t("actions.edit"), icon: <PencilSquare />, to: "edit" },
      ],
    },
    {
      actions: [
        {
          label: t("translations.actions.manage"),
          icon: <GlobeEurope />,
          to: brandTranslationsPath(brand.id),
        },
      ],
    },
    {
      actions: [
        { label: t("actions.delete"), icon: <Trash />, onClick: handleDelete },
      ],
    },
  ];

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-x-3">
          <Avatar
            variant="squared"
            src={brand.logo_url ?? undefined}
            fallback={brand.title.charAt(0).toUpperCase()}
          />
          <Heading>{brand.title}</Heading>
        </div>
        <ActionMenu groups={groups} />
      </div>
      <SectionRow
        title={t("topojsBrand.fields.description")}
        value={brand.description}
      />
      <SectionRow
        title={t("topojsBrand.fields.handle")}
        value={`/${brand.handle}`}
      />
    </Container>
  );
};
