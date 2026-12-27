import { useMemo, useState, type ComponentProps } from 'react';
import type { ProductCard as EngineProductCard } from '@salla.sa/twilight-theme-engine/product';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { withImageFallback } from '../../lib/productImage';
import { PriceAmount } from './PriceAmount';
import { WishlistHeartButton } from './WishlistHeartButton';
import { ShoppingBagIcon } from '../icons';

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
  sold_quantity?: number | null;
  has_options?: boolean;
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
  const { currency, theme } = useTwilight();
  const { t, locale } = useTranslation();
  const wishlist = useWishlist();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const { product, isPlaceholder } = useMemo(
    () => withImageFallback(props.product),
    [props.product]
  );

  const p = product as unknown as ProductExtra;
  const productId = Number(p.id);
  const inWishlist = wishlist.has(productId);
  const currCode = p.currency || currency?.code || 'SAR';
  const isAr = locale === 'ar';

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

  const layanSettings = theme?.settings as { low_stock_threshold?: number } | undefined;
  const lowStockThreshold = Number(layanSettings?.low_stock_threshold ?? 5);

  const editionTag =
    p.preorder?.label ||
    p.promotion_title ||
    (p.is_on_sale ? (isAr ? 'عرض خاص' : 'SPECIAL EDIT') : isAr ? 'إصدار حصري' : 'EXCLUSIVE');

  const isLastOne = !p.is_out_of_stock && p.quantity === 1;
  const isLowStock =
    !p.is_out_of_stock &&
    typeof p.quantity === 'number' &&
    p.quantity > 1 &&
    lowStockThreshold > 0 &&
    p.quantity <= lowStockThreshold;
  const isHighDemand =
    !p.is_out_of_stock && !isLastOne && !isLowStock && typeof p.sold_quantity === 'number' && p.sold_quantity >= 5;

  const productUrl = p.url || `/p${p.id}`;
  const hideAdd = Boolean((props as { hideAddBtn?: boolean }).hideAddBtn);

  const handleQuickAdd = async () => {
    if (p.is_out_of_stock || adding) return;
    if (p.has_options) {
      window.location.href = productUrl;
      return;
    }
    const cartApi = window.salla?.cart as
      | { addItem?: (payload: { id: number; quantity: number }) => Promise<unknown> }
      | undefined;
    if (!cartApi?.addItem) {
      window.location.href = productUrl;
      return;
    }
    try {
      setAdding(true);
      await cartApi.addItem({ id: productId, quantity: 1 });
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch {
      window.location.href = productUrl;
    } finally {
      setAdding(false);
    }
  };

  return (
    <article
      className="layan-editorial-card s-product-card-entry"
      data-image-placeholder={isPlaceholder ? 'true' : undefined}
    >
      <div className={`layan-editorial-card__media${secondImg ? ' has-hover-img' : ''}`}>
        <Link
          to={productUrl}
          className="layan-editorial-card__img-link"
          aria-label={p.name || 'Product'}
        >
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

        {/* Top-Start: Luxury Gold Edition / Exclusive Tag */}
        {editionTag && <span className="layan-editorial-card__tag">{editionTag}</span>}

        {/* Top-End: Smart Scarcity / High-Demand Pill */}
        {isLastOne && (
          <span className="layan-editorial-card__scarcity is-critical">
            <span className="layan-pulse-dot" aria-hidden="true" />
            {isAr ? 'تبقّت قطعة واحدة فقط' : 'Only 1 piece left'}
          </span>
        )}
        {isLowStock && (
          <span className="layan-editorial-card__scarcity">
            <i className="sicon-fire" aria-hidden="true" />
            {isAr ? `متبقي ${p.quantity} قطع` : `Only ${p.quantity} left`}
          </span>
        )}
        {isHighDemand && (
          <span className="layan-editorial-card__scarcity is-demand">
            {isAr ? 'طلب مرتفع ✨' : 'High Demand ✨'}
          </span>
        )}

        {/* Glassmorphic Wishlist Heart */}
        <div className="layan-editorial-card__wishlist">
          <WishlistHeartButton
            productId={productId}
            ariaLabel={t('pages.wishlist.toggle', 'Add or remove to wishlist')}
            pressed={inWishlist}
            className={`layan-card-heart ${inWishlist ? 'is-active' : ''}`}
            onClick={() => wishlist.toggle(productId)}
          />
        </div>

        {/* Slide-Up Glassmorphic Quick-Buy Bar (exact demo.html .card-quick-buy) */}
        {!hideAdd && (
          <button
            type="button"
            disabled={p.is_out_of_stock || adding}
            onClick={handleQuickAdd}
            className={`layan-editorial-card__quick-buy${added ? ' is-added' : ''}`}
          >
            <ShoppingBagIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {p.is_out_of_stock
                ? t('pages.products.out_of_stock', 'Out of Stock')
                : added
                  ? isAr
                    ? 'تمت الإضافة إلى الحقيبة ✓'
                    : 'Added to Bag ✓'
                  : adding
                    ? isAr
                      ? 'جاري الإضافة...'
                      : 'Adding...'
                    : p.has_options
                      ? isAr
                        ? 'اختيار المقاس'
                        : 'Select Size'
                      : isAr
                        ? 'إضافة إلى الحقيبة'
                        : 'Add to Bag'}
            </span>
            {!p.is_out_of_stock && !added && !adding && displayPrice > 0 && (
              <span className="layan-editorial-card__quick-price">
                • <PriceAmount amount={displayPrice} currency={currCode} />
              </span>
            )}
          </button>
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
                  أو 4 دفعات بقيمة{' '}
                  <b>
                    <PriceAmount amount={splitAmt} currency={currCode} />
                  </b>{' '}
                  مع تمارا / تابي
                </>
              ) : (
                <>
                  Or 4 payments of{' '}
                  <b>
                    <PriceAmount amount={splitAmt} currency={currCode} />
                  </b>
                </>
              )}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
