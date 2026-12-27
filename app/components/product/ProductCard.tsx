import { useMemo, type ComponentProps } from 'react';
import type { ProductCard as EngineProductCard } from '@salla.sa/twilight-theme-engine/product';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import { withImageFallback } from '../../lib/productImage';
import { PriceAmount } from './PriceAmount';
import { WishlistHeartButton } from './WishlistHeartButton';

type ProductCardProps = ComponentProps<typeof EngineProductCard>;

interface ProductExtra {
  id: number | string;
  name?: string;
  url?: string;
  subtitle?: string;
  promotion_title?: string;
  status?: string;
  type?: string;
  quantity?: number | null;
  is_out_of_stock?: boolean;
  is_on_sale?: boolean;
  price?: number | { amount?: number; currency?: string };
  sale_price?: number | { amount?: number; currency?: string };
  regular_price?: number | { amount?: number; currency?: string };
  currency?: string;
  image?: { url?: string; alt?: string };
  thumbnail?: string;
  images?: Array<{ url?: string; type?: string }>;
  category?: { name?: string };
  preorder?: { label?: string };
}

function numericAmount(val: number | { amount?: number } | undefined): number {
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && typeof val.amount === 'number') return val.amount;
  const parsed = Number(val);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function ProductCard(props: ProductCardProps) {
  const { currency } = useTwilight();
  const { t, locale } = useTranslation();
  const wishlist = useWishlist();

  const { product, isPlaceholder } = useMemo(
    () => withImageFallback(props.product),
    [props.product]
  );

  const p = product as unknown as ProductExtra;
  const productId = Number(p.id);
  const inWishlist = wishlist.has(productId);
  const currCode = p.currency || currency?.code || 'SAR';

  const primaryImg = p.image?.url || p.thumbnail || '';
  const secondImg = useMemo(() => {
    if (!Array.isArray(p.images)) return '';
    const found = p.images.find(
      (img) => img?.url && img.url !== primaryImg && img.type !== 'video'
    );
    return found?.url || '';
  }, [p.images, primaryImg]);

  const saleAmt = numericAmount(p.sale_price);
  const regularAmt = numericAmount(p.regular_price);
  const baseAmt = numericAmount(p.price);
  const displayPrice = p.is_on_sale && saleAmt > 0 ? saleAmt : baseAmt;
  const splitAmt = displayPrice > 0 ? Math.round((displayPrice / 4) * 10) / 10 : 0;

  const badgeText = p.preorder?.label || p.promotion_title || '';
  const isLowStock =
    !p.is_out_of_stock && typeof p.quantity === 'number' && p.quantity > 0 && p.quantity <= 5;
  const productUrl = p.url || `/p${p.id}`;
  const isAr = locale === 'ar';

  return (
    <article
      className="layan-editorial-card s-product-card-entry"
      data-image-placeholder={isPlaceholder ? 'true' : undefined}
    >
      <div className={`layan-editorial-card__media${secondImg ? ' has-hover-img' : ''}`}>
        <Link to={productUrl} className="layan-editorial-card__img-link" aria-label={p.name || 'Product'}>
          <img
            src={primaryImg}
            alt={p.image?.alt || p.name || ''}
            loading="lazy"
            className="layan-editorial-card__img layan-editorial-card__img--primary"
          />
          {secondImg && (
            <img
              src={secondImg}
              alt={p.name || ''}
              loading="lazy"
              className="layan-editorial-card__img layan-editorial-card__img--hover"
            />
          )}
        </Link>

        {badgeText && <span className="layan-editorial-card__tag">{badgeText}</span>}

        {isLowStock && (
          <span className="layan-editorial-card__scarcity">
            <i className="sicon-fire" aria-hidden="true" />{' '}
            {isAr ? `متبقي ${p.quantity} قطع` : `Only ${p.quantity} left`}
          </span>
        )}

        <div className="layan-editorial-card__wishlist">
          <WishlistHeartButton
            productId={productId}
            ariaLabel={t('pages.wishlist.toggle', 'Add or remove to wishlist')}
            pressed={inWishlist}
            className={`s-product-card-wishlist-btn animated ${inWishlist ? 's-product-card-wishlist-added pulse-anime' : 'not-added un-favorited'}`}
            onClick={() => wishlist.toggle(productId)}
          />
        </div>

        {!(props as { hideAddBtn?: boolean; hideAddButton?: boolean }).hideAddBtn && (
          <div className="layan-editorial-card__quick-buy">
            <SallaAddProductButton
              product-id={String(p.id)}
              product-status={p.status || 'sale'}
              product-type={p.type || 'product'}
              fill="solid"
              width="wide"
              loader-position="center"
            >
              <span>
                {p.is_out_of_stock
                  ? t('pages.products.out_of_stock', 'Out of Stock')
                  : t('pages.products.add_to_cart', 'Add to Cart')}
              </span>
            </SallaAddProductButton>
          </div>
        )}
      </div>

      <div className="layan-editorial-card__meta">
        {(p.subtitle || p.category?.name) && (
          <span className="layan-editorial-card__category">
            {p.subtitle || p.category?.name}
          </span>
        )}

        <h3 className="layan-editorial-card__title">
          <Link to={productUrl}>{p.name}</Link>
        </h3>

        <div className="layan-editorial-card__price-row">
          <span className={`layan-editorial-card__price${p.is_on_sale ? ' is-sale' : ''}`}>
            <PriceAmount amount={displayPrice} currency={currCode} />
          </span>
          {p.is_on_sale && regularAmt > displayPrice && (
            <span className="layan-editorial-card__original">
              <PriceAmount amount={regularAmt} currency={currCode} />
            </span>
          )}
        </div>

        {splitAmt > 0 && (
          <div className="layan-editorial-card__split">
            <i className="sicon-credit-card" aria-hidden="true" />
            <span>
              {isAr ? (
                <>
                  أو 4 دفعات بقيمة <b><PriceAmount amount={splitAmt} currency={currCode} /></b> مع تمارا / تابي
                </>
              ) : (
                <>
                  Or 4 payments of <b><PriceAmount amount={splitAmt} currency={currCode} /></b>
                </>
              )}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
