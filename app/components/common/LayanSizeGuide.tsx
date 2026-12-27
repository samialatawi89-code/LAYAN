import { Suspense, useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { ImageModal } from '@salla.sa/twilight-theme-engine/modal';

interface LayanSizeGuideSettings {
  size_guide_enabled?: boolean;
  size_guide_label?: string;
  size_guide_image?: string;
}

export function LayanSizeGuide() {
  const { theme } = useTwilight();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const settings = theme?.settings as LayanSizeGuideSettings | undefined;
  if (!settings?.size_guide_enabled || !settings?.size_guide_image) return null;

  const label = settings.size_guide_label || t('pages.products.size_guide', 'Size Guide');

  return (
    <>
      <button
        type="button"
        className="layan-size-guide-btn"
        onClick={() => setOpen(true)}
      >
        <i className="sicon-ruler" aria-hidden="true" />
        <span>{label}</span>
      </button>

      <Suspense fallback={null}>
        <ImageModal
          isOpen={open}
          onClose={() => setOpen(false)}
          src={settings.size_guide_image}
          alt={label}
          title={label}
        />
      </Suspense>
    </>
  );
}
