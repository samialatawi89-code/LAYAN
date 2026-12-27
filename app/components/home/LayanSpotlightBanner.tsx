import { Link } from '@salla.sa/twilight-theme-engine/common';

interface LinkValue {
  url?: string;
}

export interface LayanSpotlightBannerData {
  section_visible?: boolean;
  image?: string;
  badge?: string;
  title?: string;
  description?: string;
  cta_label?: string;
  cta_url?: LinkValue[] | string;
  reverse_layout?: boolean;
}

export function LayanSpotlightBanner({ data }: { data: LayanSpotlightBannerData }) {
  if (data?.section_visible === false) return null;
  const href =
    typeof data?.cta_url === 'string'
      ? data.cta_url
      : data?.cta_url?.[0]?.url || '/products';

  return (
    <section className="s-block layan-spotlight container">
      <div
        className={`layan-spotlight__card${data?.reverse_layout ? ' layan-spotlight__card--reverse' : ''}`}
      >
        <div className="layan-spotlight__text">
          {data?.badge && <span className="layan-spotlight__badge">{data.badge}</span>}
          {data?.title && <h2 className="layan-spotlight__title">{data.title}</h2>}
          {data?.description && <p className="layan-spotlight__desc">{data.description}</p>}
          {data?.cta_label && (
            <div>
              <Link to={href} className="layan-btn-gold">
                <span>{data.cta_label}</span>
              </Link>
            </div>
          )}
        </div>

        <div className="layan-spotlight__media">
          {data?.image && (
            <img
              src={data.image}
              alt={data.title || 'Spotlight'}
              loading="lazy"
              className="layan-spotlight__img"
            />
          )}
        </div>
      </div>
    </section>
  );
}
