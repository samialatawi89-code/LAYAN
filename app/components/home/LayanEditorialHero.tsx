import { Link } from '@salla.sa/twilight-theme-engine/common';
import { parseSlideVideo, youtubeEmbedUrl } from '../../lib/slideVideo';

interface LinkValue {
  url?: string;
}

export interface LayanEditorialHeroData {
  section_visible?: boolean;
  image?: string;
  video_url?: string;
  badge?: string;
  title?: string;
  subtitle?: string;
  cta_label?: string;
  cta_url?: LinkValue[] | string;
  secondary_label?: string;
  secondary_url?: LinkValue[] | string;
  hero_height?: string | Array<{ value?: string }>;
  without_overlay?: boolean;
}

const DEFAULT_HERO_IMAGE =
  'https://cdn.salla.sa/ZrBEO/MopzhoqpTkDObcKc8Q8n77AuydanfsGXdZO7iinH.jpg';

function resolveHref(raw?: LinkValue[] | string): string {
  if (!raw) return '/products';
  if (typeof raw === 'string') return raw;
  return raw[0]?.url || '/products';
}

function resolveHeight(raw?: string | Array<{ value?: string }>): 'full' | 'medium' {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const val = typeof first === 'string' ? first : first?.value;
  return val === 'medium' ? 'medium' : 'full';
}

export function LayanEditorialHero({ data }: { data: LayanEditorialHeroData }) {
  if (data?.section_visible === false) return null;
  const primaryHref = resolveHref(data?.cta_url);
  const secondaryHref = resolveHref(data?.secondary_url);
  const posterImage = data?.image || DEFAULT_HERO_IMAGE;
  const parsedVideo = parseSlideVideo(data?.video_url);
  const heightMode = resolveHeight(data?.hero_height);

  return (
    <section
      className={`s-block layan-hero-editorial layan-hero-editorial--${heightMode}`}
    >
      {/* Fallback / poster image always renders first for fast LCP */}
      <img
        src={posterImage}
        alt={data?.title || 'Layan Editorial'}
        className="layan-hero-editorial__media"
        loading="eager"
      />

      {/* Optional background video: direct MP4/WebM or YouTube embed */}
      {parsedVideo?.kind === 'file' && (
        <video
          className="layan-hero-editorial__media layan-hero-editorial__video"
          autoPlay
          muted
          loop
          playsInline
          poster={posterImage}
        >
          <source src={parsedVideo.src} />
        </video>
      )}

      {parsedVideo?.kind === 'youtube' && (
        <iframe
          className="layan-hero-editorial__yt"
          src={youtubeEmbedUrl(parsedVideo.id)}
          title={data?.title || 'Layan Editorial Video'}
          allow="autoplay; encrypted-media"
          tabIndex={-1}
          aria-hidden="true"
        />
      )}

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
