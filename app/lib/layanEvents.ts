import type { Product } from '@salla.sa/twilight-theme-engine/types';

export const LAYAN_CART_DRAWER_OPEN_EVENT = 'layan:cart-drawer:open';
export const LAYAN_QUICK_VIEW_OPEN_EVENT = 'layan:quick-view:open';

export interface QuickViewPayload {
  productId: number;
  initialProduct?: Partial<Product>;
}

export function openLayanCartDrawer(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(LAYAN_CART_DRAWER_OPEN_EVENT));
}

export function openLayanQuickView(payload: QuickViewPayload): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<QuickViewPayload>(LAYAN_QUICK_VIEW_OPEN_EVENT, { detail: payload })
  );
}
