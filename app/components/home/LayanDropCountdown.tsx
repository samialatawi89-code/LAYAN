import { useEffect, useState } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

interface LinkValue {
  url?: string;
}

export interface LayanDropCountdownData {
  section_visible?: boolean;
  badge?: string;
  title?: string;
  description?: string;
  end_date?: string;
  cta_label?: string;
  cta_url?: LinkValue[] | string;
}

function calcRemaining(endDate?: string) {
  const target = endDate ? new Date(endDate).getTime() : NaN;
  if (Number.isNaN(target)) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

export function LayanDropCountdown({ data }: { data: LayanDropCountdownData }) {
  const { t } = useTranslation();
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (data?.section_visible === false) return;
    setTime(calcRemaining(data?.end_date));
    const timer = setInterval(() => setTime(calcRemaining(data?.end_date)), 1000);
    return () => clearInterval(timer);
  }, [data?.end_date, data?.section_visible]);

  if (data?.section_visible === false) return null;

  const href =
    typeof data?.cta_url === 'string'
      ? data.cta_url
      : data?.cta_url?.[0]?.url || '/offers';

  return (
    <section className="s-block layan-countdown container">
      <div className="layan-countdown__box">
        <div className="layan-countdown__info">
          {data?.badge && <span className="layan-spotlight__badge">{data.badge}</span>}
          {data?.title && <h2 className="layan-countdown__title">{data.title}</h2>}
          {data?.description && <p className="layan-countdown__desc">{data.description}</p>}
        </div>

        <div className="layan-countdown__timer" role="timer" aria-live="polite">
          <div className="layan-countdown__unit">
            <span className="layan-countdown__value">{pad(time.days)}</span>
            <span className="layan-countdown__label">{t('common.countdown.days', 'Days')}</span>
          </div>
          <div className="layan-countdown__unit">
            <span className="layan-countdown__value">{pad(time.hours)}</span>
            <span className="layan-countdown__label">{t('common.countdown.hours', 'Hours')}</span>
          </div>
          <div className="layan-countdown__unit">
            <span className="layan-countdown__value">{pad(time.minutes)}</span>
            <span className="layan-countdown__label">{t('common.countdown.minutes', 'Min')}</span>
          </div>
          <div className="layan-countdown__unit">
            <span className="layan-countdown__value">{pad(time.seconds)}</span>
            <span className="layan-countdown__label">{t('common.countdown.seconds', 'Sec')}</span>
          </div>
        </div>

        {data?.cta_label && (
          <div>
            <Link to={href} className="layan-btn-gold">
              <span>{data.cta_label}</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
