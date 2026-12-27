import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { openLayanCartDrawer, openLayanQuickView } from '../../lib/layanEvents';
import { PriceAmount } from '../product/PriceAmount';
import { ShoppingBagIcon } from '../icons';

type PickerValue =
  | string
  | number
  | { id?: unknown; value?: unknown; key?: unknown }
  | null
  | undefined;

export interface ShopTheLookHotspot {
  product?: PickerValue | PickerValue[] | { source_value?: PickerValue[] };
  x?: number | string;
  y?: number | string;
  label?: string;
}

export interface LayanShopTheLookData {
  section_visible?: boolean;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  look_image?: string;
  hotspots?: ShopTheLookHotspot[];
}

function extractProductId(raw: ShopTheLookHotspot['product']): number | null {
  if (raw == null) return null;
  if (typeof raw === 'object' && !Array.isArray(raw) && 'source_value' in raw) {
    return extractProductId(raw.source_value);
  }
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first === 'number' && Number.isFinite(first)) return first;
  if (typeof first === 'string' && /^\d+$/.test(first.trim())) return Number(first.trim());
  if (first && typeof first === 'object') {
    const obj = first as { id?: unknown; value?: unknown; key?: unknown };
    const candidate = obj.id ?? obj.value ?? obj.key;
    if (typeof candidate === 'number' && Number.isFinite(candidate)) return candidate;
    if (typeof candidate === 'string' && /^\d+$/.test(candidate.trim())) {
      return Number(candidate.trim());
    }
  }
  return null;
}

function clampCoord(raw: number | string | undefined, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(6, Math.min(94, n));
}

function numericPrice(val: unknown): number {
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && typeof (val as { amount?: unknown }).amount === 'number') {
    return (val as { amount: number }).amount;
  }
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

export function LayanShopTheLook({ data }: { data: LayanShopTheLookData }) {
  const { t } = useTranslation();
  const { currency } = useTwilight();
  const [activeIndex, setActiveIndex] = useState(0);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedId, setAddedId] = useState<number | null>(null);

  const normalizedHotspots = useMemo(() => {
    const rawList = Array.isArray(data?.hotspots) ? data.hotspots : [];
    return rawList
      .map((item, index) => ({
        index,
        productId: extractProductId(item.product),
        x: clampCoord(item.x, 30 + ((index * 18) % 50)),
        y: clampCoord(item.y, 28 + ((index * 20) % 48)),
        label: item.label || '',
      }))
      .filter((h): h is { index: number; productId: number; x: number; y: number; label: string } =>
        h.productId !== null
      );
  }, [data?.hotspots]);

  const productIds = useMemo(
    () => Array.from(new Set(normalizedHotspots.map((h) => h.productId))),
    [normalizedHotspots]
  );

  const productsQuery = useQuery({
    ...product.queries.list({
      source: 'selected',
      sourceValue: productIds,
      perPage: Math.max(productIds.length, 1),
    }),
    enabled: data?.section_visible !== false && productIds.length > 0,
  });

  if (data?.section_visible === false || !data?.look_image) return null;

  const productMap = new Map<number, Product>();
  for (const item of productsQuery.data?.items ?? []) {
    productMap.set(Number(item.id), item);
  }

  const resolvedPins = normalizedHotspots
    .map((pin) => ({
      ...pin,
      product: productMap.get(pin.productId),
    }))
    .filter((pin): pin is typeof pin & { product: Product } => Boolean(pin.product));

  const safeActiveIdx = activeIndex < resolvedPins.length ? activeIndex : 0;
  const activePin = resolvedPins[safeActiveIdx];
  const currCode = currency?.code || 'SAR';

  const handleQuickAdd = async (item: Product) => {
    const p = item as unknown as {
      id: number | string;
      url?: string;
      has_options?: boolean;
      is_out_of_stock?: boolean;
    };
    const id = Number(p.id);
    if (p.is_out_of_stock || addingId === id) return;
    if (p.has_options) {
      openLayanQuickView({ productId: id, initialProduct: item });
      return;
    }
    const cartApi = window.salla?.cart as
      | { addItem?: (payload: { id: number; quantity: number }) => Promise<unknown> }
      | undefined;
    if (!cartApi?.addItem) {
      window.location.href = p.url || `/p${id}`;
      return;
    }
    try {
      setAddingId(id);
      await cartApi.addItem({ id, quantity: 1 });
      setAddedId(id);
      openLayanCartDrawer();
      setTimeout(() => setAddedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      window.location.href = p.url || `/p${id}`;
    } finally {
      setAddingId(null);
    }
  };

  return (
    <section
      className="s-block layan-shop-look container"
      aria-label={data.title || t('layan.shop_look.title', 'Shop the Look')}
    >
      <div className="layan-shop-look__header">
        {data.eyebrow && <span className="layan-shop-look__eyebrow">{data.eyebrow}</span>}
        <h2 className="layan-shop-look__title">
          {data.title || t('layan.shop_look.title', 'Shop the Look')}
        </h2>
        {data.subtitle && <p className="layan-shop-look__subtitle">{data.subtitle}</p>}
      </div>

      <div className="layan-shop-look__grid">
        {/* Interactive Look Canvas */}
        <div className="layan-shop-look__canvas">
          <img
            src={data.look_image}
            alt={data.title || t('layan.shop_look.title', 'Shop the Look')}
            loading="lazy"
            className="layan-shop-look__img"
          />

          {resolvedPins.map((pin, idx) => {
            const isActive = idx === safeActiveIdx;
            return (
              <button
                key={`${pin.productId}-${idx}`}
                type="button"
                className={`layan-shop-look__pin${isActive ? ' is-active' : ''}`}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                aria-pressed={isActive}
                aria-label={pin.label || pin.product.name || t('layan.shop_look.view_piece', 'View piece')}
                onClick={() => setActiveIndex(idx)}
              >
                <span className="layan-shop-look__pin-pulse" aria-hidden="true" />
                <span className="layan-shop-look__pin-dot">{idx + 1}</span>
              </button>
            );
          })}
        </div>

        {/* Linked Look Products Panel */}
        <div className="layan-shop-look__panel">
          {productsQuery.isLoading ? (
            <div className="layan-shop-look__empty">
              <span className="layan-spinner" aria-hidden="true" />
              <p>{t('layan.shop_look.loading', 'Loading look pieces...')}</p>
            </div>
          ) : resolvedPins.length === 0 ? (
            <div className="layan-shop-look__empty">
              <p>{t('layan.shop_look.empty', 'Select products from the theme editor to link this look.')}</p>
            </div>
          ) : (
            <>
              {activePin && (() => {
                const prod = activePin.product as unknown as {
                  id: number | string;
                  name?: string;
                  url?: string;
                  image?: { url?: string; alt?: string };
                  thumbnail?: string;
                  price?: unknown;
                  sale_price?: unknown;
                  regular_price?: unknown;
                  is_on_sale?: boolean;
                  has_options?: boolean;
                  is_out_of_stock?: boolean;
                };
                const id = Number(prod.id);
                const url = prod.url || `/p${id}`;
                const img = prod.image?.url || prod.thumbnail || '';
                const saleAmt = numericPrice(prod.sale_price);
                const baseAmt = numericPrice(prod.price);
                const regAmt = numericPrice(prod.regular_price);
                const displayPrice = prod.is_on_sale && saleAmt > 0 ? saleAmt : baseAmt;

                return (
                  <article className="layan-shop-look__card" data-testid="shop-look-active-card">
                    <Link to={url} className="layan-shop-look__card-media">
                      {img && <img src={img} alt={prod.image?.alt || prod.name || ''} loading="lazy" />}
                    </Link>

                    <div className="layan-shop-look__card-body">
                      {activePin.label && (
                        <span className="layan-shop-look__card-tag">{activePin.label}</span>
                      )}
                      <h3 className="layan-shop-look__card-title">
                        <Link to={url}>{prod.name}</Link>
                      </h3>

                      <div className="layan-shop-look__card-price">
                        <strong>
                          <PriceAmount amount={displayPrice} currency={currCode} />
                        </strong>
                        {prod.is_on_sale && regAmt > displayPrice && (
                          <span className="layan-shop-look__card-regular">
                            <PriceAmount amount={regAmt} currency={currCode} />
                          </span>
                        )}
                      </div>

                      <div className="layan-shop-look__card-actions">
                        <button
                          type="button"
                          className="layan-btn-primary layan-shop-look__add-btn"
                          disabled={prod.is_out_of_stock || addingId === id}
                          onClick={() => handleQuickAdd(activePin.product)}
                        >
                          <ShoppingBagIcon className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {prod.is_out_of_stock
                              ? t('pages.products.out_of_stock', 'Out of Stock')
                              : addedId === id
                                ? t('layan.card.added_to_bag', 'Added to Bag ✓')
                                : addingId === id
                                  ? t('layan.card.adding', 'Adding...')
                                  : prod.has_options
                                    ? t('layan.card.select_size', 'Select Size')
                                    : t('layan.card.add_to_bag', 'Add to Bag')}
                          </span>
                        </button>

                        <Link to={url} className="layan-btn-secondary layan-shop-look__view-btn">
                          {t('layan.shop_look.view_product', 'View Details')}
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })()}

              {/* All Look Pieces Selector Strip */}
              {resolvedPins.length > 1 && (
                <div className="layan-shop-look__thumbs" role="tablist">
                  {resolvedPins.map((pin, idx) => {
                    const p = pin.product as unknown as {
                      name?: string;
                      image?: { url?: string };
                      thumbnail?: string;
                    };
                    const thumb = p.image?.url || p.thumbnail || '';
                    const isActive = idx === safeActiveIdx;
                    return (
                      <button
                        key={`thumb-${pin.productId}-${idx}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`layan-shop-look__thumb${isActive ? ' is-active' : ''}`}
                        onClick={() => setActiveIndex(idx)}
                      >
                        <span className="layan-shop-look__thumb-num">{idx + 1}</span>
                        {thumb && <img src={thumb} alt={p.name || ''} loading="lazy" />}
                        <span className="layan-shop-look__thumb-name">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
