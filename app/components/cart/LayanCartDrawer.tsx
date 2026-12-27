import { useCallback, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouterState } from '@tanstack/react-router';
import { cart } from '@salla.sa/twilight-theme-engine/api/cart';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { CartItem as CartItemType, Money } from '@salla.sa/twilight-theme-engine/types';
import { LAYAN_CART_DRAWER_OPEN_EVENT } from '../../lib/layanEvents';
import { PriceAmount } from '../product/PriceAmount';
import { CloseIcon, Delete01Icon, MinusIcon, PlusIcon, ShoppingBagIcon } from '../icons';

interface LayanCartDrawerSettings {
  layan_cart_drawer_enabled?: boolean;
  layan_cart_drawer_auto_open?: boolean;
  free_shipping_threshold?: number;
}

interface SallaCartSdk {
  updateItem?: (payload: { id: number | string; quantity: number }) => Promise<unknown>;
  deleteItem?: (id: number | string) => Promise<unknown>;
  submit?: () => Promise<unknown>;
}

function moneyAmount(value: number | Money | undefined | null): number {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object' && typeof value.amount === 'number') return value.amount;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function itemImage(item: CartItemType): string {
  const raw = item as unknown as {
    product_image?: string;
    image?: string | { url?: string };
    thumbnail?: string;
  };
  if (typeof raw.product_image === 'string' && raw.product_image) return raw.product_image;
  if (typeof raw.image === 'string' && raw.image) return raw.image;
  if (raw.image && typeof raw.image === 'object' && raw.image.url) return raw.image.url;
  if (typeof raw.thumbnail === 'string' && raw.thumbnail) return raw.thumbnail;
  return '';
}

export function LayanCartDrawer() {
  const { theme } = useTwilight();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const settings = theme?.settings as LayanCartDrawerSettings | undefined;
  const enabled = settings?.layan_cart_drawer_enabled !== false;
  const autoOpen = settings?.layan_cart_drawer_auto_open !== false;
  const freeShipThreshold = Number(settings?.free_shipping_threshold ?? 500);

  const [open, setOpen] = useState(false);

  // Close drawer when navigating to another page
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Subscribe to Salla official cart events + custom open trigger
  useEffect(() => {
    if (!enabled) return;

    const handleCustomOpen = () => setOpen(true);
    const handleItemAdded = () => {
      if (autoOpen) setOpen(true);
    };

    window.addEventListener(LAYAN_CART_DRAWER_OPEN_EVENT, handleCustomOpen);
    window.salla?.event?.on?.('cart::item.added', handleItemAdded);

    return () => {
      window.removeEventListener(LAYAN_CART_DRAWER_OPEN_EVENT, handleCustomOpen);
      window.salla?.event?.off?.('cart::item.added', handleItemAdded);
    };
  }, [enabled, autoOpen]);

  // Lock scroll & support Escape key while open
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.body.classList.add('modal-is-open');
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('modal-is-open');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!enabled || !open) return null;

  return (
    <LayanCartDrawerContent
      freeShipThreshold={freeShipThreshold}
      onClose={() => setOpen(false)}
    />
  );
}

function LayanCartDrawerContent({
  freeShipThreshold,
  onClose,
}: {
  freeShipThreshold: number;
  onClose: () => void;
}) {
  const { currency } = useTwilight();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<number | string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const cartIdQuery = useQuery(cart.queries.currentId());
  const cartId = cartIdQuery.data;

  const cartQuery = useQuery({
    ...cart.queries.detail(cartId!),
    enabled: cartId != null,
  });

  const invalidateCart = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: cart.queries.currentId().queryKey });
    if (cartId != null) {
      queryClient.invalidateQueries({ queryKey: cart.queries.detail(cartId).queryKey });
    }
  }, [cartId, queryClient]);

  useEffect(() => {
    window.salla?.event?.on?.('cart::updated', invalidateCart);
    window.salla?.event?.on?.('cart::item.added', invalidateCart);
    return () => {
      window.salla?.event?.off?.('cart::updated', invalidateCart);
      window.salla?.event?.off?.('cart::item.added', invalidateCart);
    };
  }, [invalidateCart]);

  const cartData = cartQuery.data;
  const items = cartData?.items ?? [];
  const currCode = currency?.code || 'SAR';
  const rawCart = cartData as unknown as {
    sub_total?: number | Money;
    total?: number | Money;
    count?: number;
  };
  const subtotal = moneyAmount(rawCart?.sub_total ?? rawCart?.total);
  const total = moneyAmount(rawCart?.total ?? rawCart?.sub_total);
  const itemCount =
    typeof rawCart?.count === 'number'
      ? rawCart.count
      : items.reduce((acc, it) => acc + (Number(it.quantity) || 1), 0);

  const remaining = Math.max(0, Math.round(freeShipThreshold - subtotal));
  const progressPct =
    freeShipThreshold > 0 ? Math.min(100, Math.round((subtotal / freeShipThreshold) * 100)) : 0;

  const isLoading = cartIdQuery.isLoading || (cartId != null && cartQuery.isLoading && !cartData);

  const handleUpdateQty = async (item: CartItemType, nextQty: number) => {
    const sdk = window.salla?.cart as SallaCartSdk | undefined;
    if (!sdk?.updateItem || busyId !== null) return;
    if (nextQty < 1) {
      await handleDeleteItem(item.id);
      return;
    }
    try {
      setBusyId(item.id);
      await sdk.updateItem({ id: item.id, quantity: nextQty });
      invalidateCart();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteItem = async (id: number | string) => {
    const sdk = window.salla?.cart as SallaCartSdk | undefined;
    if (!sdk?.deleteItem || busyId !== null) return;
    try {
      setBusyId(id);
      await sdk.deleteItem(id);
      invalidateCart();
    } finally {
      setBusyId(null);
    }
  };

  const handleCheckout = async () => {
    const sdk = window.salla?.cart as SallaCartSdk | undefined;
    if (sdk?.submit) {
      try {
        setSubmitting(true);
        await sdk.submit();
      } catch {
        window.location.href = '/cart';
      } finally {
        setSubmitting(false);
      }
      return;
    }
    window.location.href = '/cart';
  };

  return (
    <div
      className="layan-cart-drawer"
      role="dialog"
      aria-modal="true"
      aria-label={t('layan.drawer.title', 'Shopping Bag')}
      data-testid="layan-cart-drawer"
    >
      <div
        className="layan-cart-drawer__backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="layan-cart-drawer__panel">
        <header className="layan-cart-drawer__header">
          <div className="layan-cart-drawer__heading">
            <ShoppingBagIcon className="w-5 h-5" aria-hidden="true" />
            <h2>
              {t('layan.drawer.title', 'Shopping Bag')}{' '}
              <span className="layan-cart-drawer__count">({itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            className="layan-cart-drawer__close"
            onClick={onClose}
            aria-label={t('common.elements.close', 'Close')}
          >
            <CloseIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        {/* Free Shipping Progress Bar */}
        {freeShipThreshold > 0 && items.length > 0 && (
          <div className="layan-cart-drawer__shipping">
            <p className="layan-cart-drawer__shipping-text">
              {remaining === 0 ? (
                <>
                  {t('layan.cart.free_shipping_unlocked_prefix', 'You unlocked')}{' '}
                  <b>
                    {t(
                      'layan.cart.free_shipping_unlocked_highlight',
                      'Complimentary Royal Shipping'
                    )}
                  </b>{' '}
                  ✨
                </>
              ) : (
                <>
                  {t('layan.cart.free_shipping_remaining_prefix', 'Add')}{' '}
                  <b>
                    <PriceAmount amount={remaining} currency={currCode} />
                  </b>{' '}
                  {t(
                    'layan.cart.free_shipping_remaining_suffix',
                    'more for complimentary royal shipping'
                  )}
                </>
              )}
            </p>
            <div className="layan-cart-drawer__shipping-track">
              <div
                className="layan-cart-drawer__shipping-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="layan-cart-drawer__body">
          {isLoading ? (
            <div className="layan-cart-drawer__state">
              <span className="layan-spinner" aria-hidden="true" />
              <p>{t('layan.drawer.loading', 'Loading your bag...')}</p>
            </div>
          ) : items.length === 0 ? (
            <div className="layan-cart-drawer__state">
              <ShoppingBagIcon className="w-10 h-10 opacity-40" aria-hidden="true" />
              <p>{t('pages.cart.empty_cart', 'Your cart is empty')}</p>
              <button
                type="button"
                className="layan-btn-secondary layan-cart-drawer__continue"
                onClick={onClose}
              >
                {t('layan.drawer.continue_shopping', 'Continue Shopping')}
              </button>
            </div>
          ) : (
            <ul className="layan-cart-drawer__list">
              {items.map((item) => {
                const img = itemImage(item);
                const qty = Number(item.quantity) || 1;
                const rowTotal = moneyAmount(
                  (item as unknown as { total?: number | Money; product_price?: number | Money })
                    .total ??
                    (item as unknown as { product_price?: number | Money }).product_price
                );
                const isBusy = busyId === item.id;
                const itemUrl = item.url || `/p${item.product_id}`;

                return (
                  <li
                    key={item.id}
                    className={`layan-cart-drawer__item${isBusy ? ' is-busy' : ''}`}
                  >
                    <Link
                      to={itemUrl}
                      className="layan-cart-drawer__thumb"
                      onClick={onClose}
                    >
                      {img ? (
                        <img src={img} alt={item.product_name || ''} loading="lazy" />
                      ) : (
                        <ShoppingBagIcon className="w-6 h-6 opacity-40" aria-hidden="true" />
                      )}
                    </Link>

                    <div className="layan-cart-drawer__info">
                      <div className="layan-cart-drawer__info-top">
                        <Link
                          to={itemUrl}
                          className="layan-cart-drawer__name"
                          onClick={onClose}
                        >
                          {item.product_name}
                        </Link>
                        <button
                          type="button"
                          className="layan-cart-drawer__remove"
                          disabled={isBusy}
                          aria-label={t('layan.drawer.remove_item', 'Remove item')}
                          onClick={() => handleDeleteItem(item.id)}
                        >
                          <Delete01Icon className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="layan-cart-drawer__info-bottom">
                        <div className="layan-cart-drawer__stepper">
                          <button
                            type="button"
                            disabled={isBusy}
                            aria-label={t('layan.drawer.decrease_qty', 'Decrease quantity')}
                            onClick={() => handleUpdateQty(item, qty - 1)}
                          >
                            <MinusIcon className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            disabled={isBusy}
                            aria-label={t('layan.drawer.increase_qty', 'Increase quantity')}
                            onClick={() => handleUpdateQty(item, qty + 1)}
                          >
                            <PlusIcon className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="layan-cart-drawer__price">
                          <PriceAmount amount={rowTotal} currency={currCode} />
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <footer className="layan-cart-drawer__footer">
            <div className="layan-cart-drawer__total-row">
              <span>{t('layan.drawer.subtotal', 'Subtotal')}</span>
              <strong>
                <PriceAmount amount={total} currency={currCode} />
              </strong>
            </div>

            <div className="layan-cart-drawer__actions">
              <button
                type="button"
                className="layan-btn-primary layan-cart-drawer__checkout"
                disabled={submitting}
                onClick={handleCheckout}
              >
                {submitting
                  ? t('layan.drawer.processing', 'Processing...')
                  : t('layan.drawer.checkout', 'Proceed to Checkout')}
              </button>
              <Link
                to="/cart"
                className="layan-btn-secondary layan-cart-drawer__view-cart"
                onClick={onClose}
              >
                {t('layan.drawer.view_cart', 'View Full Bag')}
              </Link>
            </div>
          </footer>
        )}
      </aside>
    </div>
  );
}
