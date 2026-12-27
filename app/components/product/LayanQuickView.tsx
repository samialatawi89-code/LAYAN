import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouterState } from '@tanstack/react-router';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import {
  LAYAN_QUICK_VIEW_OPEN_EVENT,
  openLayanCartDrawer,
  type QuickViewPayload,
} from '../../lib/layanEvents';
import { PriceAmount } from './PriceAmount';
import { CloseIcon, MinusIcon, PlusIcon, ShoppingBagIcon } from '../icons';

interface OptionDetail {
  id: number | string;
  name?: string;
  additional_price?: number;
  is_out?: boolean;
  option_value?: string;
}

interface ProductOptionGroup {
  id: number | string;
  name?: string;
  required?: boolean;
  type?: string;
  details?: OptionDetail[];
}

interface ExtendedProduct {
  id: number | string;
  name?: string;
  subtitle?: string;
  description?: string;
  url?: string;
  price?: number | { amount?: number };
  sale_price?: number | { amount?: number };
  regular_price?: number | { amount?: number };
  is_on_sale?: boolean;
  is_out_of_stock?: boolean;
  quantity?: number | null;
  image?: { url?: string; alt?: string };
  thumbnail?: string;
  images?: Array<{ url?: string; alt?: string; type?: string }>;
  options?: ProductOptionGroup[];
}

function numAmount(val: number | { amount?: number } | undefined): number {
  if (typeof val === 'number') return val;
  if (val && typeof val === 'object' && typeof val.amount === 'number') return val.amount;
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

export function LayanQuickView() {
  const { theme } = useTwilight();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const enabled =
    (theme?.settings as { layan_quick_view_enabled?: boolean } | undefined)
      ?.layan_quick_view_enabled !== false;

  const [payload, setPayload] = useState<QuickViewPayload | null>(null);
  const open = enabled && payload !== null;

  // Close on route navigation
  useEffect(() => {
    setPayload(null);
  }, [pathname]);

  // Listen for global quick-view open event
  useEffect(() => {
    if (!enabled) return;
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<QuickViewPayload>).detail;
      if (!detail?.productId) return;
      setPayload(detail);
    };
    window.addEventListener(LAYAN_QUICK_VIEW_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(LAYAN_QUICK_VIEW_OPEN_EVENT, onOpen);
  }, [enabled]);

  // Escape key & scroll lock
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPayload(null);
    };
    document.body.classList.add('modal-is-open');
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('modal-is-open');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!open || !payload) return null;

  return <LayanQuickViewDialog key={payload.productId} payload={payload} onClose={() => setPayload(null)} />;
}

function LayanQuickViewDialog({
  payload,
  onClose,
}: {
  payload: QuickViewPayload;
  onClose: () => void;
}) {
  const { currency } = useTwilight();
  const { t } = useTranslation();
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string | number>>({});
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const detailQuery = useQuery(product.queries.detail(String(payload.productId)));

  const activeProduct = (detailQuery.data ?? payload.initialProduct) as
    | (Partial<Product> & ExtendedProduct)
    | undefined;

  const galleryImages = useMemo(() => {
    if (!activeProduct) return [];
    const list: string[] = [];
    if (Array.isArray(activeProduct.images)) {
      for (const img of activeProduct.images) {
        if (img?.url && img.type !== 'video' && !list.includes(img.url)) {
          list.push(img.url);
        }
      }
    }
    const fallback = activeProduct.image?.url || activeProduct.thumbnail;
    if (fallback && !list.includes(fallback)) list.unshift(fallback);
    return list;
  }, [activeProduct]);

  const optionGroups = useMemo(() => {
    if (!Array.isArray(activeProduct?.options)) return [];
    return activeProduct.options.filter(
      (opt) => Array.isArray(opt.details) && opt.details.length > 0
    );
  }, [activeProduct?.options]);

  if (!activeProduct) return null;

  const currCode = currency?.code || 'SAR';
  const saleAmt = numAmount(activeProduct.sale_price);
  const regAmt = numAmount(activeProduct.regular_price);
  const baseAmt = numAmount(activeProduct.price);
  const displayPrice = activeProduct.is_on_sale && saleAmt > 0 ? saleAmt : baseAmt;
  const maxQty =
    typeof activeProduct.quantity === 'number' && activeProduct.quantity > 0
      ? activeProduct.quantity
      : 99;
  const productUrl = activeProduct.url || `/p${payload.productId}`;
  const mainImage = galleryImages[selectedImageIdx] || galleryImages[0] || '';

  const handleAddToCart = async () => {
    if (activeProduct.is_out_of_stock || submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    // Validate required options
    for (const group of optionGroups) {
      if (group.required && selectedOptions[String(group.id)] == null) {
        setErrorMsg(
          t('layan.quickview.select_required', 'Please select all required options first.')
        );
        return;
      }
    }

    const cartApi = window.salla?.cart as
      | {
          addItem?: (payload: {
            id: number;
            quantity: number;
            options?: Record<string, string | number>;
          }) => Promise<unknown>;
        }
      | undefined;

    if (!cartApi?.addItem) {
      window.location.href = productUrl;
      return;
    }

    try {
      setSubmitting(true);
      await cartApi.addItem({
        id: payload.productId,
        quantity,
        ...(Object.keys(selectedOptions).length > 0 ? { options: selectedOptions } : {}),
      });
      setSuccessMsg(t('layan.card.added_to_bag', 'Added to Bag ✓'));
      setTimeout(() => {
        onClose();
        openLayanCartDrawer();
      }, 450);
    } catch {
      setErrorMsg(
        t('layan.quickview.add_error', 'Could not add this item. Please try from the product page.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="layan-quickview"
      role="dialog"
      aria-modal="true"
      aria-label={activeProduct.name || t('layan.quickview.title', 'Quick View')}
      data-testid="layan-quickview"
    >
      <div
        className="layan-quickview__backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="layan-quickview__dialog">
        <button
          type="button"
          className="layan-quickview__close"
          onClick={onClose}
          aria-label={t('common.elements.close', 'Close')}
        >
          <CloseIcon className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="layan-quickview__grid">
          {/* Gallery */}
          <div className="layan-quickview__gallery">
            <div className="layan-quickview__main-media">
              {mainImage && (
                <img src={mainImage} alt={activeProduct.name || ''} loading="eager" />
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="layan-quickview__thumbs">
                {galleryImages.slice(0, 5).map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    className={`layan-quickview__thumb${idx === selectedImageIdx ? ' is-active' : ''}`}
                    onClick={() => setSelectedImageIdx(idx)}
                    aria-label={`${t('layan.quickview.image', 'Image')} ${idx + 1}`}
                  >
                    <img src={imgUrl} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details & Official Cart Form */}
          <div className="layan-quickview__details">
            <span className="layan-quickview__eyebrow">
              {t('layan.quickview.title', 'Quick View')}
            </span>

            <h2 className="layan-quickview__title">{activeProduct.name}</h2>

            {activeProduct.subtitle && (
              <p className="layan-quickview__subtitle">{activeProduct.subtitle}</p>
            )}

            <div className="layan-quickview__price-row">
              <span className="layan-quickview__price">
                <PriceAmount amount={displayPrice} currency={currCode} />
              </span>
              {activeProduct.is_on_sale && regAmt > displayPrice && (
                <span className="layan-quickview__regular">
                  <PriceAmount amount={regAmt} currency={currCode} />
                </span>
              )}
              <span
                className={`layan-quickview__stock${activeProduct.is_out_of_stock ? ' is-out' : ''}`}
              >
                {activeProduct.is_out_of_stock
                  ? t('pages.products.out_of_stock', 'Out of Stock')
                  : t('layan.quickview.in_stock', 'In Stock')}
              </span>
            </div>

            {detailQuery.isLoading && (
              <p className="layan-quickview__loading">
                {t('layan.quickview.loading_options', 'Loading options...')}
              </p>
            )}

            {/* Dynamic Options / Sizes */}
            {optionGroups.length > 0 && (
              <div className="layan-quickview__options">
                {optionGroups.map((group) => (
                  <div key={group.id} className="layan-quickview__option-group">
                    <span className="layan-quickview__option-label">
                      {group.name}
                      {group.required && <span className="layan-quickview__req"> *</span>}
                    </span>
                    <div className="layan-quickview__option-pills">
                      {(group.details ?? []).map((opt) => {
                        const isSelected = selectedOptions[String(group.id)] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={opt.is_out}
                            aria-pressed={isSelected}
                            className={`layan-quickview__option-pill${isSelected ? ' is-selected' : ''}`}
                            onClick={() => {
                              setErrorMsg(null);
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [String(group.id)]: opt.id,
                              }));
                            }}
                          >
                            {opt.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity & Add to Cart */}
            {!activeProduct.is_out_of_stock && (
              <div className="layan-quickview__buy-row">
                <div className="layan-quickview__qty">
                  <button
                    type="button"
                    aria-label={t('layan.drawer.decrease_qty', 'Decrease quantity')}
                    disabled={quantity <= 1 || submitting}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <MinusIcon className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    aria-label={t('layan.drawer.increase_qty', 'Increase quantity')}
                    disabled={quantity >= maxQty || submitting}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  >
                    <PlusIcon className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  className="layan-btn-primary layan-quickview__add-btn"
                  disabled={submitting}
                  onClick={handleAddToCart}
                >
                  <ShoppingBagIcon className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? t('layan.card.adding', 'Adding...')
                      : t('layan.card.add_to_bag', 'Add to Bag')}
                  </span>
                </button>
              </div>
            )}

            {errorMsg && (
              <p className="layan-quickview__feedback is-error" role="alert">
                {errorMsg}
              </p>
            )}
            {successMsg && (
              <p className="layan-quickview__feedback is-success" role="status">
                {successMsg}
              </p>
            )}

            <Link
              to={productUrl}
              className="layan-quickview__full-link"
              onClick={onClose}
            >
              {t('layan.quickview.view_full', 'View Full Product Details')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
