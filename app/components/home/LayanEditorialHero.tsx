import { Link } from '@salla.sa/twilight-theme-engine/common';

interface LinkValue {
  url?: string;
}

export interface LayanEditorialHeroData {
  image?: string;
  video_url?: string;
  badge?: string;
  title?: string;
  subtitle?: string;
  cta_label?: string;
  cta_url?: LinkValue[] | string;
  secondary_label?: string;
  secondary_url?: LinkValue[] | string;
  without_overlay?: boolean;
}

function resolveHref(raw?: LinkValue[] | string): string {
  if (!raw) return '/products';
  if (typeof raw === 'string') return raw;
  return raw[0]?.url || '/products';
}

export function LayanEditorialHero({ data }: { data: LayanEditorialHeroData }) {
  const primaryHref = resolveHref(data?.cta_url);
  const secondaryHref = resolveHref(data?.secondary_url);

  return (
    <section className="s-block layan-hero-editorial">
      {data?.video_url ? (
        <video
          className="layan-hero-editorial__media"
          autoPlay
          muted
          loop
          playsInline
          poster={data.image}
        >
          <source src={data.video_url} type="video/mp4" />
        </video>
      ) : data?.image ? (
        <img
          src={data.image}
          alt={data.title || 'Layan Editorial'}
          className="layan-hero-editorial__media"
          loading="eager"
        />
      ) : null}

      {!data?.without_overlay && <div className="layan-hero-editorial__overlay" />}

      <div className="container">
        <div className="layan-hero-editorial__content">
          {data?.badge && <div className="layan-hero-editorial__badge">{data.badge}</div>}
          {data?.title && <h2 className="layan-hero-editorial__title">{data.title}</h2>}
          {data?.subtitle && <p className="layan-hero-editorial__subtitle">{data.subtitle}</p>}

          {(data?.cta_label || data?.secondary_label) && (
            <div className="layan-hero-editorial__actions">
              {data?.cta_label && (
                <Link to={primaryHref} className="layan-btn-gold">
                  <span>{data.cta_label}</span>
                </Link>
              )}
              {data?.secondary_label && (
                <Link to={secondaryHref} className="layan-btn-outline">
                  {data.secondary_label}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
