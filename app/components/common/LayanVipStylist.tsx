import { useEffect, useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

interface LayanVipSettings {
  vip_stylist_enabled?: boolean;
  vip_stylist_phone?: string;
  vip_stylist_label?: string;
}

export function LayanVipStylist() {
  const { theme } = useTwilight();
  const { t } = useTranslation();
  const [pageContext, setPageContext] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPageContext(` — ${document.title} (${window.location.href})`);
    }
  }, []);

  const settings = theme?.settings as LayanVipSettings | undefined;
  if (!settings?.vip_stylist_enabled || !settings?.vip_stylist_phone) return null;

  const phone = settings.vip_stylist_phone.replace(/[\s+-]/g, '');
  if (!phone) return null;

  const label = settings.vip_stylist_label || t('common.vip_stylist_label', 'VIP Stylist');
  const baseMsg = t('common.vip_stylist_default_msg', 'Hello, I would like styling assistance');
  const msg = `${baseMsg}${pageContext}`;

  return (
    <a
      href={`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="layan-vip-float"
      aria-label={label}
    >
      <span className="layan-vip-float__icon" aria-hidden="true">
        <i className="sicon-whatsapp" />
      </span>
      <span>{label}</span>
    </a>
  );
}
