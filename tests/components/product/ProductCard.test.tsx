import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { ProductCard } from '../../../app/components/product/ProductCard';
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../../app/lib/productImage';

const wishlistState = { ids: [] as number[] };
const wishlistToggle = vi.fn((id: number) => {
  wishlistState.ids = wishlistState.ids.includes(id)
    ? wishlistState.ids.filter((x) => x !== id)
    : [...wishlistState.ids, id];
});

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, ...rest }: { to: string; children?: React.ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  CurrencySymbol: ({ currency }: { currency?: string }) => <span>{currency ?? 'SAR'}</span>,
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({
    has: (id: number) => wishlistState.ids.includes(id),
    toggle: wishlistToggle,
  }),
}));

const storeSettings = { showPriceAsDash: false };
const themeSettings: { low_stock_threshold?: number } = { low_stock_threshold: 5 };

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    store: { settings: { product: { show_price_as_dash: storeSettings.showPriceAsDash } } },
    theme: { settings: themeSettings },
    currency: { code: 'SAR' },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));

beforeEach(() => {
  storeSettings.showPriceAsDash = false;
  themeSettings.low_stock_threshold = 5;
  wishlistState.ids = [];
  wishlistToggle.mockClear();
  delete (window as unknown as { salla?: unknown }).salla;
  cleanup();
});

describe('Layan ProductCard', () => {
  it('renders product title, link, normal price, and 4-installment split payment pill', () => {
    const { container, getByText, getByTestId } = render(
      <ProductCard
        product={
          {
            id: 42,
            name: 'Silk Evening Gown',
            url: '/silk-evening-gown',
            price: 800,
            subtitle: 'SILK GOWN',
            image: { url: 'https://example.com/dress.jpg', alt: 'Silk Dress' },
          } as never
        }
      />
    );

    expect(getByTestId('product-card').getAttribute('data-image-placeholder')).toBeNull();
    expect(getByText('Silk Evening Gown').closest('a')?.getAttribute('href')).toBe(
      '/silk-evening-gown'
    );
    expect(getByText('SILK GOWN')).toBeTruthy();
    expect(container.querySelector('.layan-editorial-card__price')?.textContent).toContain('800');
    // 800 / 4 = 200
    expect(container.querySelector('.layan-editorial-card__split')?.textContent).toContain('200');
  });

  it('renders sale price with struck regular price and SPECIAL EDIT badge', () => {
    const { container, getByText } = render(
      <ProductCard
        product={
          {
            id: 10,
            name: 'Royal Kaftan',
            price: 740,
            sale_price: 740,
            regular_price: 890,
            is_on_sale: true,
            image: { url: 'https://example.com/kaftan.jpg' },
          } as never
        }
      />
    );

    expect(getByText('SPECIAL EDIT')).toBeTruthy();
    expect(container.querySelector('.layan-editorial-card__price.is-sale')?.textContent).toContain(
      '740'
    );
    expect(container.querySelector('.layan-editorial-card__original')?.textContent).toContain('890');
  });

  it('displays a dash for zero price when show_price_as_dash is enabled', () => {
    storeSettings.showPriceAsDash = true;
    const { container } = render(
      <ProductCard product={{ id: 7, name: 'Free Sample', price: 0 } as never} />
    );

    expect(container.querySelector('.layan-editorial-card__price')?.textContent?.trim()).toBe('-');
  });

  it('falls back to placeholder image when product has no photo', () => {
    const { container, getByTestId } = render(
      <ProductCard product={{ id: 8, name: 'No Photo Item', price: 100 } as never} />
    );

    const img = container.querySelector('.layan-editorial-card__img--primary') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe(PRODUCT_IMAGE_PLACEHOLDER);
    expect(getByTestId('product-card').getAttribute('data-image-placeholder')).toBe('true');
  });

  it('renders second hover image when product.images contains a distinct second photo', () => {
    const { container } = render(
      <ProductCard
        product={
          {
            id: 11,
            name: 'Dual Photo Dress',
            price: 600,
            image: { url: 'https://example.com/front.jpg' },
            images: [
              { url: 'https://example.com/front.jpg', type: 'image' },
              { url: 'https://example.com/back.jpg', type: 'image' },
            ],
          } as never
        }
      />
    );

    const hoverImg = container.querySelector('.layan-editorial-card__img--hover');
    expect(hoverImg?.getAttribute('src')).toBe('https://example.com/back.jpg');
  });

  it('shows smart scarcity badges: last piece, low stock, and high demand', () => {
    const { getByText, rerender } = render(
      <ProductCard product={{ id: 1, name: 'A', price: 200, quantity: 1 } as never} />
    );
    expect(getByText('Only 1 piece left')).toBeTruthy();

    rerender(<ProductCard product={{ id: 2, name: 'B', price: 200, quantity: 3 } as never} />);
    expect(getByText('Only 3 left')).toBeTruthy();

    rerender(
      <ProductCard
        product={{ id: 3, name: 'C', price: 200, quantity: 20, sold_quantity: 12 } as never}
      />
    );
    expect(getByText('High Demand ✨')).toBeTruthy();
  });

  it('prefers promotion_title over default edition tag', () => {
    const { getByText } = render(
      <ProductCard
        product={
          { id: 12, name: 'Edition Dress', price: 900, promotion_title: 'EDITION 01' } as never
        }
      />
    );
    expect(getByText('EDITION 01')).toBeTruthy();
  });

  it('toggles wishlist state and exposes aria-pressed and data-id', () => {
    wishlistState.ids = [42];
    const { getByLabelText } = render(
      <ProductCard product={{ id: '42', name: 'Saved Dress', price: 500 } as never} />
    );
    const btn = getByLabelText('Add or remove to wishlist');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.getAttribute('data-id')).toBe('42');

    fireEvent.click(btn);
    expect(wishlistToggle).toHaveBeenCalledWith(42);
  });

  it('calls salla.cart.addItem on quick-add and shows confirmation state', async () => {
    const addItem = vi.fn().mockResolvedValue({ ok: true });
    (window as unknown as { salla: unknown }).salla = { cart: { addItem } };

    const { getByRole, getByText } = render(
      <ProductCard product={{ id: 99, name: 'Satin Abaya', price: 580 } as never} />
    );

    const addBtn = getByRole('button', { name: /Add to Bag/i });
    fireEvent.click(addBtn);

    await waitFor(() => expect(addItem).toHaveBeenCalledWith({ id: 99, quantity: 1 }));
    await waitFor(() => expect(getByText('Added to Bag ✓')).toBeTruthy());
  });

  it('shows Select Size label for products with options and disables button when out of stock', () => {
    const { getByRole, rerender } = render(
      <ProductCard
        product={{ id: 50, name: 'Sized Dress', price: 700, has_options: true } as never}
      />
    );
    expect(getByRole('button', { name: /Select Size/i })).toBeTruthy();

    rerender(
      <ProductCard
        product={{ id: 51, name: 'Sold Out Dress', price: 700, is_out_of_stock: true } as never}
      />
    );
    const outBtn = getByRole('button', { name: /Out of Stock/i }) as HTMLButtonElement;
    expect(outBtn.disabled).toBe(true);
  });
});
