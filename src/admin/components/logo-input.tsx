import { Avatar, Button, toast } from "@medusajs/ui";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { uploadFile } from "../lib/queries";

type Props = {
  value: string | null;
  // Shown while there is no logo, e.g. the brand's initial.
  fallback: string;
  onChange: (url: string | null) => void;
};

// Uploads through the store's file provider (/admin/uploads) and keeps only the URL.
export const LogoInput = ({ value, fallback, onChange }: Props) => {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file) {
      return;
    }

    setUploading(true);

    try {
      onChange(await uploadFile(file));
    } catch (e) {
      toast.error(
        t("topojsBrand.toast.uploadFailed", { message: (e as Error).message }),
      );
    } finally {
      setUploading(false);

      if (input.current) {
        input.current.value = "";
      }
    }
  };

  return (
    <div className="flex items-center gap-x-4">
      <Avatar
        variant="squared"
        size="xlarge"
        src={value ?? undefined}
        fallback={fallback}
      />
      <div className="flex gap-x-2">
        <Button
          type="button"
          size="small"
          variant="secondary"
          isLoading={uploading}
          onClick={() => input.current?.click()}
        >
          {value
            ? t("topojsBrand.fields.logoReplace")
            : t("topojsBrand.fields.logoUpload")}
        </Button>
        {value && (
          <Button
            type="button"
            size="small"
            variant="transparent"
            onClick={() => onChange(null)}
          >
            {t("topojsBrand.fields.logoRemove")}
          </Button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => upload(e.target.files?.[0])}
      />
    </div>
  );
};
